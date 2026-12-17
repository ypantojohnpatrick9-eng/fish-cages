<?php

namespace App\Services;

use App\Models\AbacPolicy;
use App\Models\AccessLog;
use App\Models\FishCage;
use App\Models\User;
use Illuminate\Http\Request;

class AbacAuthorizationService
{
    public function evaluate(User $user, string $action, ?FishCage $fishCage = null, ?Request $request = null): array
    {
        if (! $user->isActive()) {
            return $this->deny($user, $action, $fishCage, 'The account is disabled.', $request);
        }

        $action = strtolower($action);
        $owns = $fishCage ? $fishCage->owner_user_id === $user->id : false;
        $areaMatches = $fishCage ? $this->areaMatches($user, $fishCage) : false;

        $result = $this->evaluatePolicy($user, $action, [
            'owns_record' => $owns,
            'area_matches' => $areaMatches,
            'resource_status' => $fishCage?->status,
        ]);

        return $result['decision'] === 'PERMIT'
            ? $this->permit($user, $action, $fishCage, $result['reason'], $request)
            : $this->deny($user, $action, $fishCage, $result['reason'], $request);
    }

    public function evaluatePolicy(User $user, string $action, array $attributes): array
    {
        if (! $user->isActive()) {
            return ['decision' => 'DENY', 'reason' => 'The account is disabled.'];
        }
        $role = $user->role;
        $action = strtolower($action);
        $owns = ($attributes['owns_record'] ?? false) === true;
        $areaMatches = ($attributes['area_matches'] ?? false) === true;
        $resourceStatus = $attributes['resource_status'] ?? null;
        $matchingPolicies = [];

        foreach (AbacPolicy::query()->where('enabled', true)->get() as $policy) {
            $conditions = $policy->conditions ?? [];
            $roleMatch = empty($conditions['roles']) || in_array($role, $conditions['roles'], true);
            $actionMatch = empty($conditions['actions']) || in_array($action, array_map('strtolower', $conditions['actions']), true);
            $ownershipMatch = ! isset($conditions['requires_ownership']) || $owns === (bool) $conditions['requires_ownership'];
            $areaMatch = ! isset($conditions['requires_area_match']) || $areaMatches === (bool) $conditions['requires_area_match'];
            $accountStatusMatch = ! isset($conditions['account_status'])
                || strcasecmp((string) $conditions['account_status'], (string) $user->account_status) === 0;
            $resourceStatusMatch = ! isset($conditions['resource_status'])
                || $resourceStatus !== null && in_array((string) $resourceStatus, (array) $conditions['resource_status'], true);

            if ($roleMatch && $actionMatch && $ownershipMatch && $areaMatch && $accountStatusMatch && $resourceStatusMatch) {
                $matchingPolicies[] = $policy;
            }
        }

        foreach ($matchingPolicies as $policy) {
            if (strcasecmp($policy->effect, 'deny') === 0) {
                return ['decision' => 'DENY', 'reason' => $policy->name.': '.$policy->description];
            }
        }

        foreach ($matchingPolicies as $policy) {
            if (strcasecmp($policy->effect, 'permit') === 0) {
                return ['decision' => 'PERMIT', 'reason' => $policy->name.': '.$policy->description];
            }
        }

        return ['decision' => 'DENY', 'reason' => 'No enabled policy permits this action.'];
    }

    private function areaMatches(User $user, FishCage $fishCage): bool
    {
        $assignedAreas = preg_split('/[;,\/]/', (string) $user->assigned_area, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        foreach ($assignedAreas as $area) {
            if (strcasecmp(trim($area), trim($fishCage->barangay)) === 0) {
                return true;
            }
        }

        return strcasecmp((string) $user->assigned_area, 'Municipal-wide') === 0;
    }

    private function permit(User $user, string $action, ?FishCage $fishCage, string $reason, ?Request $request): array
    {
        return $this->record($user, $action, $fishCage, 'PERMIT', $reason, $request);
    }

    private function deny(User $user, string $action, ?FishCage $fishCage, string $reason, ?Request $request): array
    {
        return $this->record($user, $action, $fishCage, 'DENY', $reason, $request);
    }

    private function record(User $user, string $action, ?FishCage $fishCage, string $decision, string $reason, ?Request $request): array
    {
        $existing = AccessLog::query()
            ->where('user_id', $user->id)
            ->where('action', ucfirst($action))
            ->where('target_resource', $fishCage?->cage_code)
            ->where('decision', $decision)
            ->where('reason', $reason)
            ->where('created_at', '>=', now()->subMinute())
            ->latest('id')
            ->exists();

        if (! $existing) {
            AccessLog::create([
                'user_id' => $user->id,
                'action' => ucfirst($action),
                'target_resource' => $fishCage?->cage_code,
                'decision' => $decision,
                'reason' => $reason,
                'ip_address' => $request?->ip(),
            ]);
        }

        return ['decision' => $decision, 'reason' => $reason];
    }
}

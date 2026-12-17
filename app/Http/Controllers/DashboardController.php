<?php

namespace App\Http\Controllers;

use App\Models\AccessLog;
use App\Models\FishCage;
use App\Models\FishCageInspection;
use App\Models\FishCageRegistrationDecision;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $decision = $this->abac->evaluate($user, 'view_dashboard', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $query = $this->visibleCages($user);
        if ($user->role === 'Fish Cage Owner') {
            $cages = $query
                ->latest('id')
                ->get(['id', 'cage_code', 'barangay', 'location', 'species', 'status', 'registration_date']);
            $statusCounts = $cages->countBy('status');
            $upcomingInspections = FishCageInspection::query()
                ->whereHas('cage', fn ($cagesQuery) => $cagesQuery
                    ->where('owner_user_id', $user->id))
                ->where('status', 'Scheduled')
                ->whereDate('scheduled_date', '>=', now()->toDateString())
                ->with('cage:id,cage_code,location')
                ->orderBy('scheduled_date')
                ->limit(4)
                ->get()
                ->map(fn (FishCageInspection $inspection) => [
                    'inspection_code' => $inspection->inspection_code,
                    'cage_code' => $inspection->cage?->cage_code,
                    'location' => $inspection->cage?->location,
                    'scheduled_date' => $inspection->scheduled_date?->toDateString(),
                ])
                ->values();
            $decisionActivities = FishCageRegistrationDecision::query()
                ->whereHas('cage', fn ($cagesQuery) => $cagesQuery
                    ->where('owner_user_id', $user->id))
                ->with('cage:id,cage_code')
                ->latest()
                ->limit(4)
                ->get()
                ->map(fn (FishCageRegistrationDecision $decision) => [
                    'title' => 'Application status updated',
                    'detail' => ($decision->cage?->cage_code ?? 'Fish cage')
                        .' • '.$decision->status,
                    'time' => $decision->created_at?->diffForHumans(),
                    'tone' => 'bg-[#2878A5]',
                    'timestamp' => $decision->created_at?->timestamp ?? 0,
                ]);
            $inspectionActivities = FishCageInspection::query()
                ->whereHas('cage', fn ($cagesQuery) => $cagesQuery
                    ->where('owner_user_id', $user->id))
                ->with('cage:id,cage_code')
                ->latest('updated_at')
                ->limit(3)
                ->get()
                ->map(fn (FishCageInspection $inspection) => [
                    'title' => 'Inspection update',
                    'detail' => ($inspection->cage?->cage_code ?? 'Fish cage')
                        .' • '.$inspection->status,
                    'time' => $inspection->updated_at?->diffForHumans(),
                    'tone' => 'bg-emerald-500',
                    'timestamp' => $inspection->updated_at?->timestamp ?? 0,
                ]);
            $recentActivities = $decisionActivities
                ->concat($inspectionActivities)
                ->sortByDesc('timestamp')
                ->take(5)
                ->map(fn (array $activity) => [
                    'title' => $activity['title'],
                    'detail' => $activity['detail'],
                    'time' => $activity['time'],
                    'tone' => $activity['tone'],
                ])
                ->values();

            return Inertia::render('owner-dashboard', [
                'ownerName' => $user->name,
                'summary' => [
                    'total' => $cages->count(),
                    'active' => (int) ($statusCounts['Active'] ?? 0),
                    'pending' => (int) ($statusCounts['Pending Verification'] ?? 0),
                    'needsAttention' => (int) ($statusCounts['Rejected'] ?? 0)
                        + (int) ($statusCounts['Correction Requested'] ?? 0),
                    'registeredFishCages' => $cages
                        ->whereIn('status', ['Active', 'Inactive'])
                        ->count(),
                    'pendingApplications' => (int) ($statusCounts['Pending Verification'] ?? 0)
                        + (int) ($statusCounts['Correction Requested'] ?? 0),
                    'approvedApplications' => $cages
                        ->whereIn('status', ['Active', 'Inactive'])
                        ->count(),
                    'unreadNotifications' => null,
                ],
                'cages' => $cages->map(fn (FishCage $cage) => [
                    'id' => $cage->id,
                    'cage_code' => $cage->cage_code,
                    'barangay' => $cage->barangay,
                    'location' => $cage->location,
                    'species' => $cage->species,
                    'status' => $cage->status,
                    'registration_date' => $cage->registration_date?->toDateString(),
                ])->values(),
                'announcements' => [],
                'notifications' => [],
                'upcomingInspections' => $upcomingInspections,
                'recentActivities' => $recentActivities,
            ]);
        }

        $cages = $query->get(['id', 'cage_code', 'owner_name', 'owner_user_id', 'barangay', 'status', 'registration_date', 'created_at']);

        $total = $cages->count();
        $statusCounts = $cages->countBy('status');
        $barangays = $cages->countBy('barangay')->sortDesc();
        $ownerCount = $cages->whereNotNull('owner_user_id')->pluck('owner_user_id')->unique()->count();
        $monthly = $this->monthlyRegistrations($cages);

        $recentCages = $cages
            ->sortByDesc(fn (FishCage $cage) => $cage->created_at)
            ->take(4)
            ->values()
            ->map(fn (FishCage $cage) => [
                'title' => 'Fish cage record updated',
                'detail' => $cage->cage_code.' • '.$cage->barangay,
                'time' => $cage->created_at?->diffForHumans(),
                'tone' => 'bg-[#2878A5]',
            ]);

        $deniedLogs = AccessLog::query()
            ->where('decision', 'DENY')
            ->latest()
            ->limit(2)
            ->get(['action', 'target_resource', 'reason', 'created_at'])
            ->map(fn (AccessLog $log) => [
                'title' => 'Access denied by ABAC policy',
                'detail' => $log->target_resource ? $log->target_resource.' • '.$log->reason : $log->reason,
                'time' => $log->created_at?->diffForHumans(),
                'tone' => 'bg-rose-500',
            ]);

        $activities = $recentCages->concat($deniedLogs)
            ->sortByDesc('time')
            ->take(5)
            ->values();

        return Inertia::render('dashboard', [
            'summary' => [
                'total' => $total,
                'active' => (int) ($statusCounts['Active'] ?? 0),
                'inactive' => (int) ($statusCounts['Inactive'] ?? 0),
                'pending' => (int) ($statusCounts['Pending Verification'] ?? 0),
                'rejected' => (int) ($statusCounts['Rejected'] ?? 0),
                'correction_requested' => (int) ($statusCounts['Correction Requested'] ?? 0),
                'owners' => $ownerCount,
                'barangays' => $barangays->count(),
            ],
            'areaDistribution' => $barangays->map(fn (int $value, string $name) => [
                'name' => $name,
                'value' => $value,
            ])->values(),
            'statusDistribution' => [
                ['label' => 'Active', 'value' => (int) ($statusCounts['Active'] ?? 0), 'color' => 'bg-emerald-500'],
                ['label' => 'Pending', 'value' => (int) ($statusCounts['Pending Verification'] ?? 0), 'color' => 'bg-amber-500'],
                ['label' => 'Correction', 'value' => (int) ($statusCounts['Correction Requested'] ?? 0), 'color' => 'bg-sky-500'],
                ['label' => 'Inactive', 'value' => (int) ($statusCounts['Inactive'] ?? 0), 'color' => 'bg-slate-400'],
                ['label' => 'Rejected', 'value' => (int) ($statusCounts['Rejected'] ?? 0), 'color' => 'bg-rose-400'],
            ],
            'monthlyRegistrations' => $monthly,
            'activities' => $activities,
            'asOf' => now()->toFormattedDayDateString(),
        ]);
    }

    private function visibleCages(User $user): Builder
    {
        $query = FishCage::query();

        if ($user->role === 'Fish Cage Owner') {
            $query->where('owner_user_id', $user->id);
        } elseif ($user->role === 'Fisheries Inspector' && $user->assigned_area !== 'Municipal-wide') {
            $areas = preg_split('/[,;\\/]/', (string) $user->assigned_area, -1, PREG_SPLIT_NO_EMPTY) ?: [];
            $query->whereIn('barangay', array_map('trim', $areas));
        }

        return $query;
    }

    private function monthlyRegistrations($cages): array
    {
        $months = collect();
        for ($offset = 11; $offset >= 0; $offset--) {
            $month = now()->subMonths($offset);
            $months->push([
                'label' => $month->format('M'),
                'value' => $cages
                    ->filter(fn (FishCage $cage) => $cage->registration_date?->format('Y-m') === $month->format('Y-m'))
                    ->count(),
            ]);
        }

        return $months->all();
    }
}

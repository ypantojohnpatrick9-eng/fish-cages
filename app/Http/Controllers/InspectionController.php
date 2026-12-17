<?php

namespace App\Http\Controllers;

use App\Models\FishCage;
use App\Models\FishCageInspection;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InspectionController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $viewDecision = $this->abac->evaluate($user, 'view_inspections', null, $request);
        abort_unless($viewDecision['decision'] === 'PERMIT', 403, $viewDecision['reason']);

        $inspections = $this->visibleInspections($user)
            ->with([
                'cage:id,cage_code,owner_name,barangay,location',
                'inspector:id,name',
                'creator:id,name',
                'completer:id,name',
            ])
            ->latest('scheduled_date')
            ->latest('id')
            ->get();

        $cages = $this->visibleCages($user)
            ->orderBy('cage_code')
            ->get(['id', 'cage_code', 'owner_name', 'barangay', 'location']);

        $inspectors = User::query()
            ->where('role', 'Fisheries Inspector')
            ->where('account_status', 'Active')
            ->orderBy('name')
            ->get(['id', 'name', 'assigned_area']);

        return Inertia::render('inspection-management', [
            'inspections' => $inspections,
            'cages' => $cages,
            'inspectors' => $inspectors,
            'canSchedule' => $this->abac->evaluate($user, 'schedule_inspection', null, $request)['decision'] === 'PERMIT',
        ]);
    }

    public function store(Request $request)
    {
        $decision = $this->abac->evaluate($request->user(), 'schedule_inspection', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $validated = $request->validate([
            'fish_cage_id' => ['required', 'integer', 'exists:fish_cages,id'],
            'assigned_inspector_id' => ['required', 'integer', 'exists:users,id'],
            'scheduled_date' => ['required', 'date'],
            'findings' => ['nullable', 'string', 'max:2000'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'recommendations' => ['nullable', 'string', 'max:2000'],
        ]);

        $cage = FishCage::findOrFail($validated['fish_cage_id']);
        $inspector = User::query()
            ->whereKey($validated['assigned_inspector_id'])
            ->where('role', 'Fisheries Inspector')
            ->where('account_status', 'Active')
            ->firstOrFail();

        abort_unless(
            $request->user()->role !== 'Fisheries Inspector'
                || $this->areaMatches($request->user(), $cage),
            403,
            'The fish cage is outside the inspector assigned area.',
        );

        DB::transaction(function () use ($request, $cage, $inspector, $validated) {
            FishCageInspection::create([
                'inspection_code' => $this->nextInspectionCode(),
                'fish_cage_id' => $cage->id,
                'assigned_inspector_id' => $inspector->id,
                'created_by' => $request->user()->id,
                'scheduled_date' => $validated['scheduled_date'],
                'status' => 'Scheduled',
                'findings' => $validated['findings'] ?? null,
                'observations' => $validated['observations'] ?? null,
                'recommendations' => $validated['recommendations'] ?? null,
            ]);
        });

        return back()->with('success', 'Inspection scheduled.');
    }

    public function complete(Request $request, FishCageInspection $inspection)
    {
        $decision = $this->abac->evaluate($request->user(), 'complete_inspection', $inspection->cage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        abort_unless(
            in_array($request->user()->role, ['Administrator', 'Municipal Fisheries Officer'], true)
                || $inspection->assigned_inspector_id === $request->user()->id,
            403,
            'Only the assigned inspector or authorized staff may complete this inspection.',
        );

        $validated = $request->validate([
            'findings' => ['required', 'string', 'max:2000'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'recommendations' => ['nullable', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($request, $inspection, $validated) {
            $inspection->update([
                ...$validated,
                'status' => 'Completed',
                'completed_at' => now(),
                'completed_by' => $request->user()->id,
            ]);
        });

        return back()->with('success', 'Inspection marked as completed.');
    }

    private function visibleInspections(User $user): Builder
    {
        $query = FishCageInspection::query();

        if ($user->role === 'Fish Cage Owner') {
            $query->whereHas('cage', fn ($cages) => $cages->where('owner_user_id', $user->id));
        } elseif ($user->role === 'Fisheries Inspector') {
            $query->where('assigned_inspector_id', $user->id);
            if ($user->assigned_area !== 'Municipal-wide') {
                $areas = preg_split('/[,;\\/]/', (string) $user->assigned_area, -1, PREG_SPLIT_NO_EMPTY) ?: [];
                $query->whereHas('cage', fn ($cages) => $cages->whereIn('barangay', array_map('trim', $areas)));
            }
        }

        return $query;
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

    private function areaMatches(User $user, FishCage $cage): bool
    {
        $assignedAreas = preg_split('/[;,\/]/', (string) $user->assigned_area, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        foreach ($assignedAreas as $area) {
            if (strcasecmp(trim($area), trim($cage->barangay)) === 0) {
                return true;
            }
        }

        return strcasecmp((string) $user->assigned_area, 'Municipal-wide') === 0;
    }

    private function nextInspectionCode(): string
    {
        $year = now()->year;
        $lastCode = FishCageInspection::query()
            ->where('inspection_code', 'like', "INS-{$year}-%")
            ->latest('id')
            ->value('inspection_code');
        $sequence = $lastCode ? ((int) substr((string) $lastCode, -4)) + 1 : 1;

        return 'INS-'.$year.'-'.str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);
    }
}

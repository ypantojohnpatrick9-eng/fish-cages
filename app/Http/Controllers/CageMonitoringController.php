<?php

namespace App\Http\Controllers;

use App\Models\FishCage;
use App\Models\FishCageMonitoringRecord;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CageMonitoringController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $decision = $this->abac->evaluate($user, 'view_monitoring', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $cages = $this->visibleCages($user)
            ->with([
                'monitoringRecords' => fn ($query) => $query->latest('monitoring_date')->latest('id')->with('recorder:id,name'),
            ])
            ->orderBy('cage_code')
            ->get(['id', 'cage_code', 'owner_name', 'barangay', 'location', 'species', 'status']);

        $records = $cages->flatMap(function (FishCage $cage) {
            return $cage->monitoringRecords->map(function (FishCageMonitoringRecord $record) use ($cage) {
                return [
                    'id' => $record->id,
                    'fish_cage_id' => $cage->id,
                    'cage_code' => $cage->cage_code,
                    'owner_name' => $cage->owner_name,
                    'barangay' => $cage->barangay,
                    'location' => $cage->location,
                    'species' => $record->fish_species,
                    'monitoring_date' => $record->monitoring_date->toDateString(),
                    'estimated_population' => $record->estimated_population,
                    'fish_condition' => $record->fish_condition,
                    'water_condition' => $record->water_condition,
                    'feed_information' => $record->feed_information,
                    'mortality_observations' => $record->mortality_observations,
                    'remarks' => $record->remarks,
                    'recorded_by' => $record->recorder?->name,
                ];
            });
        })->sortByDesc('monitoring_date')->values();

        return Inertia::render('cage-monitoring', [
            'records' => $records,
            'cages' => $cages->map(fn (FishCage $cage) => [
                'id' => $cage->id,
                'cage_code' => $cage->cage_code,
                'owner_name' => $cage->owner_name,
                'barangay' => $cage->barangay,
                'species' => $cage->species,
            ]),
            'canCreate' => $this->canManageMonitoring($user),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'fish_cage_id' => ['required', 'integer', 'exists:fish_cages,id'],
            'monitoring_date' => ['required', 'date'],
            'fish_species' => ['required', 'string', 'max:100'],
            'estimated_population' => ['nullable', 'integer', 'min:0', 'max:2147483647'],
            'fish_condition' => ['required', 'string', 'max:100'],
            'water_condition' => ['nullable', 'string', 'max:2000'],
            'feed_information' => ['nullable', 'string', 'max:2000'],
            'mortality_observations' => ['nullable', 'string', 'max:2000'],
            'remarks' => ['nullable', 'string', 'max:2000'],
        ]);

        $cage = FishCage::findOrFail($validated['fish_cage_id']);
        $decision = $this->abac->evaluate($request->user(), 'create_monitoring', $cage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        DB::transaction(function () use ($request, $validated) {
            FishCageMonitoringRecord::create([
                ...$validated,
                'recorded_by' => $request->user()->id,
            ]);
        });

        return back()->with('success', 'Monitoring record saved.');
    }

    public function update(Request $request, FishCageMonitoringRecord $record)
    {
        $decision = $this->abac->evaluate($request->user(), 'update_monitoring', $record->cage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $validated = $request->validate([
            'monitoring_date' => ['required', 'date'],
            'fish_species' => ['required', 'string', 'max:100'],
            'estimated_population' => ['nullable', 'integer', 'min:0', 'max:2147483647'],
            'fish_condition' => ['required', 'string', 'max:100'],
            'water_condition' => ['nullable', 'string', 'max:2000'],
            'feed_information' => ['nullable', 'string', 'max:2000'],
            'mortality_observations' => ['nullable', 'string', 'max:2000'],
            'remarks' => ['nullable', 'string', 'max:2000'],
        ]);

        $record->update($validated);

        return back()->with('success', 'Monitoring record updated.');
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

    private function canManageMonitoring(User $user): bool
    {
        return in_array($user->role, [
            'Administrator',
            'Municipal Fisheries Officer',
            'Fisheries Inspector',
            'Fish Cage Owner',
        ], true);
    }
}

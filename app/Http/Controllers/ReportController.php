<?php

namespace App\Http\Controllers;

use App\Models\FishCage;
use App\Models\FishCageInspection;
use App\Models\FishCageMonitoringRecord;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    private const REPORT_TYPES = [
        'Fish Cage Inventory',
        'Distribution by Barangay',
        'Active and Inactive Cages',
        'Pending Registrations',
        'Inspection Reports',
        'Monitoring Reports',
    ];

    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $decision = $this->abac->evaluate($request->user(), 'view_reports', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $validated = $request->validate([
            'type' => ['nullable', Rule::in(self::REPORT_TYPES)],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'search' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'string', 'max:100'],
        ]);
        $type = $validated['type'] ?? self::REPORT_TYPES[0];
        $user = $request->user();
        $summaryFilters = in_array($type, ['Inspection Reports', 'Monitoring Reports'], true)
            ? []
            : $validated;
        $cages = $this->filteredCages($user, $summaryFilters)->get();
        $reportData = $this->buildReport($user, $type, $validated);

        $distribution = $cages->countBy('barangay')->sortDesc()->map(fn (int $value, string $name) => [
            'name' => $name,
            'value' => $value,
        ])->values();

        $monitoringCount = FishCageMonitoringRecord::query()
            ->whereIn('fish_cage_id', $cages->pluck('id'))
            ->when($validated['from'] ?? null, fn ($query, string $date) => $query->whereDate('monitoring_date', '>=', $date))
            ->when($validated['to'] ?? null, fn ($query, string $date) => $query->whereDate('monitoring_date', '<=', $date))
            ->count();

        $inspectionCount = FishCageInspection::query()
            ->whereIn('fish_cage_id', $cages->pluck('id'))
            ->when($validated['from'] ?? null, fn ($query, string $date) => $query->whereDate('scheduled_date', '>=', $date))
            ->when($validated['to'] ?? null, fn ($query, string $date) => $query->whereDate('scheduled_date', '<=', $date))
            ->count();

        return Inertia::render('reports', [
            'rows' => $reportData['rows'],
            'columns' => $reportData['columns'],
            'distribution' => $distribution,
            'summary' => [
                'inventory' => $cages->count(),
                'barangays' => $distribution->count(),
                'pending' => $cages->where('status', 'Pending Verification')->count(),
                'inspections' => $inspectionCount,
                'monitoring' => $monitoringCount,
            ],
            'filters' => [
                'type' => $type,
                'from' => $validated['from'] ?? '',
                'to' => $validated['to'] ?? '',
                'search' => $validated['search'] ?? '',
                'status' => $validated['status'] ?? '',
            ],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $decision = $this->abac->evaluate($request->user(), 'view_reports', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $validated = $request->validate([
            'type' => ['nullable', Rule::in(self::REPORT_TYPES)],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'search' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'string', 'max:100'],
        ]);
        $type = $validated['type'] ?? self::REPORT_TYPES[0];
        $reportData = $this->buildReport($request->user(), $type, $validated);
        $filename = str($type)->slug().'-'.now()->toDateString().'.csv';

        return response()->streamDownload(function () use ($reportData) {
            $output = fopen('php://output', 'w');
            fputcsv($output, array_column($reportData['columns'], 'label'));
            foreach ($reportData['rows'] as $row) {
                fputcsv($output, array_map(
                    fn (array $column) => $row[$column['key']] ?? '',
                    $reportData['columns'],
                ));
            }
            fclose($output);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    private function buildReport(User $user, string $type, array $filters): array
    {
        if ($type === 'Distribution by Barangay') {
            $rows = $this->filteredCages($user, $filters)
                ->get(['barangay', 'status'])
                ->groupBy('barangay')
                ->map(fn ($cages, string $barangay) => [
                    'barangay' => $barangay,
                    'total' => $cages->count(),
                    'active' => $cages->where('status', 'Active')->count(),
                    'pending' => $cages->where('status', 'Pending Verification')->count(),
                ])
                ->sortByDesc('total')
                ->values()
                ->all();

            return [
                'columns' => [
                    ['key' => 'barangay', 'label' => 'Barangay'],
                    ['key' => 'total', 'label' => 'Total Cages'],
                    ['key' => 'active', 'label' => 'Active'],
                    ['key' => 'pending', 'label' => 'Pending Verification'],
                ],
                'rows' => $rows,
            ];
        }

        if ($type === 'Inspection Reports') {
            $inspections = FishCageInspection::query()
                ->with(['cage:id,cage_code,owner_name,barangay', 'inspector:id,name'])
                ->whereIn('fish_cage_id', $this->visibleCages($user)->select('id'))
                ->when($filters['from'] ?? null, fn (Builder $query, string $date) => $query->whereDate('scheduled_date', '>=', $date))
                ->when($filters['to'] ?? null, fn (Builder $query, string $date) => $query->whereDate('scheduled_date', '<=', $date))
                ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
                ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                    $query->where(function (Builder $searchQuery) use ($search) {
                        $searchQuery->where('inspection_code', 'like', '%'.$search.'%')
                            ->orWhereHas('cage', fn (Builder $cageQuery) => $this->applyCageSearch($cageQuery, $search));
                    });
                })
                ->latest('scheduled_date')
                ->get();

            return [
                'columns' => [
                    ['key' => 'date', 'label' => 'Scheduled Date'],
                    ['key' => 'inspection_code', 'label' => 'Inspection ID'],
                    ['key' => 'cage_id', 'label' => 'Fish Cage ID'],
                    ['key' => 'barangay', 'label' => 'Barangay'],
                    ['key' => 'owner', 'label' => 'Owner'],
                    ['key' => 'inspector', 'label' => 'Inspector'],
                    ['key' => 'status', 'label' => 'Status'],
                    ['key' => 'findings', 'label' => 'Findings'],
                ],
                'rows' => $inspections->map(fn (FishCageInspection $inspection) => [
                    'date' => $inspection->scheduled_date?->toDateString(),
                    'inspection_code' => $inspection->inspection_code,
                    'cage_id' => $inspection->cage?->cage_code,
                    'barangay' => $inspection->cage?->barangay,
                    'owner' => $inspection->cage?->owner_name,
                    'inspector' => $inspection->inspector?->name,
                    'status' => $inspection->status,
                    'findings' => $inspection->findings,
                ])->all(),
            ];
        }

        if ($type === 'Monitoring Reports') {
            $monitoring = FishCageMonitoringRecord::query()
                ->with('cage:id,cage_code,owner_name,barangay,status')
                ->whereIn('fish_cage_id', $this->visibleCages($user)->select('id'))
                ->when($filters['from'] ?? null, fn (Builder $query, string $date) => $query->whereDate('monitoring_date', '>=', $date))
                ->when($filters['to'] ?? null, fn (Builder $query, string $date) => $query->whereDate('monitoring_date', '<=', $date))
                ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->whereHas('cage', fn (Builder $cageQuery) => $cageQuery->where('status', $status)))
                ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                    $query->where(function (Builder $searchQuery) use ($search) {
                        $searchQuery->where('fish_species', 'like', '%'.$search.'%')
                            ->orWhereHas('cage', fn (Builder $cageQuery) => $this->applyCageSearch($cageQuery, $search));
                    });
                })
                ->latest('monitoring_date')
                ->get();

            return [
                'columns' => [
                    ['key' => 'date', 'label' => 'Monitoring Date'],
                    ['key' => 'cage_id', 'label' => 'Fish Cage ID'],
                    ['key' => 'barangay', 'label' => 'Barangay'],
                    ['key' => 'owner', 'label' => 'Owner'],
                    ['key' => 'species', 'label' => 'Species'],
                    ['key' => 'population', 'label' => 'Estimated Population'],
                    ['key' => 'fish_condition', 'label' => 'Fish Condition'],
                    ['key' => 'water_condition', 'label' => 'Water Condition'],
                ],
                'rows' => $monitoring->map(fn (FishCageMonitoringRecord $record) => [
                    'date' => $record->monitoring_date?->toDateString(),
                    'cage_id' => $record->cage?->cage_code,
                    'barangay' => $record->cage?->barangay,
                    'owner' => $record->cage?->owner_name,
                    'species' => $record->fish_species,
                    'population' => $record->estimated_population,
                    'fish_condition' => $record->fish_condition,
                    'water_condition' => $record->water_condition,
                ])->all(),
            ];
        }

        $cages = $this->filteredCages($user, $filters);
        if ($type === 'Active and Inactive Cages') {
            $cages->whereIn('status', ['Active', 'Inactive']);
        } elseif ($type === 'Pending Registrations') {
            $cages->whereIn('status', ['Pending Verification', 'Correction Requested']);
        }

        return [
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'id', 'label' => 'Fish Cage ID'],
                ['key' => 'barangay', 'label' => 'Barangay'],
                ['key' => 'owner', 'label' => 'Owner'],
                ['key' => 'status', 'label' => 'Status'],
            ],
            'rows' => $cages->latest('registration_date')->get()
                ->map(fn (FishCage $cage) => [
                    'date' => $cage->registration_date?->toDateString(),
                    'id' => $cage->cage_code,
                    'barangay' => $cage->barangay,
                    'owner' => $cage->owner_name,
                    'status' => $cage->status,
                ])->all(),
        ];
    }

    private function filteredCages(User $user, array $filters): Builder
    {
        return $this->visibleCages($user)
            ->when($filters['from'] ?? null, fn (Builder $query, string $date) => $query->whereDate('registration_date', '>=', $date))
            ->when($filters['to'] ?? null, fn (Builder $query, string $date) => $query->whereDate('registration_date', '<=', $date))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $this->applyCageSearch($query, $search));
    }

    private function applyCageSearch(Builder $query, string $search): Builder
    {
        return $query->where(function (Builder $searchQuery) use ($search) {
            $searchQuery->where('cage_code', 'like', '%'.$search.'%')
                ->orWhere('owner_name', 'like', '%'.$search.'%')
                ->orWhere('barangay', 'like', '%'.$search.'%');
        });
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
}

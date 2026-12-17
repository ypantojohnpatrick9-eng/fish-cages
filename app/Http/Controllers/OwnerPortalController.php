<?php

namespace App\Http\Controllers;

use App\Models\FishCage;
use App\Models\FishCageInspection;
use App\Models\FishSpecies;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class OwnerPortalController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function cages(Request $request): Response
    {
        $owner = $this->authorizeOwner($request, 'view_registry');
        $cages = $this->ownerCages($owner)
            ->latest('id')
            ->get()
            ->map(fn (FishCage $cage) => [
                'id' => $cage->id,
                'cage_code' => $cage->cage_code,
                'barangay' => $cage->barangay,
                'location' => $cage->location,
                'species' => $cage->species,
                'cage_type' => $cage->cage_type,
                'dimensions' => $cage->dimensions,
                'status' => $cage->status,
                'registration_date' => $cage->registration_date?->toDateString(),
                'latitude' => $cage->latitude,
                'longitude' => $cage->longitude,
            ])
            ->values();

        return Inertia::render('my-fish-cages', ['cages' => $cages]);
    }

    public function applications(Request $request): Response
    {
        $owner = $this->authorizeOwner($request, 'view_registry');
        $staffRoles = [
            'Administrator',
            'Municipal Fisheries Officer',
            'Fisheries Inspector',
        ];
        $applications = $this->ownerCages($owner)
            ->with([
                'registrationDecisions' => fn ($query) => $query
                    ->latest()
                    ->with('actor:id,name,role'),
                'documents:id,fish_cage_id,original_name,mime_type,size,created_at',
            ])
            ->latest('id')
            ->get()
            ->map(function (FishCage $cage) use ($staffRoles) {
                $staffDecisions = $cage->registrationDecisions
                    ->filter(fn ($decision) => in_array(
                        $decision->actor?->role,
                        $staffRoles,
                        true,
                    ))
                    ->values();
                $latestStaffDecision = $staffDecisions->first();

                return [
                    'id' => $cage->id,
                    'reference' => $cage->cage_code,
                    'type' => 'Fish cage registration',
                    'submitted_at' => $cage->created_at?->toDateString(),
                    'status' => $this->applicationStatus($cage->status),
                    'cage_status' => $cage->status,
                    'staff_remarks' => $latestStaffDecision?->notes,
                    'staff_decisions' => $staffDecisions->map(fn ($decision) => [
                        'status' => $decision->status,
                        'remarks' => $decision->notes,
                        'date' => $decision->created_at?->toDateString(),
                        'staff_name' => $decision->actor?->name,
                    ])->values(),
                    'cage' => [
                        'owner_name' => $cage->owner_name,
                        'contact' => $cage->contact,
                        'barangay' => $cage->barangay,
                        'location' => $cage->location,
                        'latitude' => $cage->latitude,
                        'longitude' => $cage->longitude,
                        'cage_type' => $cage->cage_type,
                        'species' => $cage->species,
                        'dimensions' => $cage->dimensions,
                        'registration_date' => $cage->registration_date?->toDateString(),
                    ],
                    'documents' => $cage->documents->map(fn ($document) => [
                        'id' => $document->id,
                        'name' => $document->original_name,
                        'size' => $document->size,
                        'uploaded_at' => $document->created_at?->toDateString(),
                    ])->values(),
                    'can_respond' => $cage->status === 'Correction Requested',
                ];
            })
            ->values();

        return Inertia::render('my-applications', [
            'applications' => $applications,
            'speciesOptions' => FishSpecies::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->pluck('name')
                ->values(),
            'ownerName' => $owner->name,
            'applicationReference' => $this->newApplicationReference(),
            'today' => now()->toDateString(),
        ]);
    }

    public function announcementsNotifications(Request $request): Response
    {
        $this->authorizeOwner($request, 'view_dashboard');

        return Inertia::render('announcements-notifications', [
            'announcements' => [],
            'notifications' => [],
            'notificationsConfigured' => false,
        ]);
    }

    public function inspectionUpdates(Request $request): Response
    {
        $owner = $this->authorizeOwner($request, 'view_dashboard');
        $inspections = FishCageInspection::query()
            ->whereHas('cage', fn ($query) => $query->where('owner_user_id', $owner->id))
            ->with('cage:id,cage_code,barangay,location')
            ->orderByDesc('scheduled_date')
            ->latest('id')
            ->get()
            ->map(fn (FishCageInspection $inspection) => [
                'id' => $inspection->id,
                'inspection_code' => $inspection->inspection_code,
                'cage_code' => $inspection->cage?->cage_code,
                'barangay' => $inspection->cage?->barangay,
                'location' => $inspection->cage?->location,
                'scheduled_date' => $inspection->scheduled_date?->toDateString(),
                'status' => $inspection->status,
                'findings' => $inspection->status === 'Completed'
                    ? $inspection->findings
                    : null,
                'recommendations' => $inspection->status === 'Completed'
                    ? $inspection->recommendations
                    : null,
            ])
            ->values();

        return Inertia::render('owner-inspection-updates', [
            'inspections' => $inspections,
        ]);
    }

    public function helpContact(Request $request): Response
    {
        $this->authorizeOwner($request, 'view_dashboard');

        return Inertia::render('owner-help-contact');
    }

    private function authorizeOwner(Request $request, string $action): User
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->role === 'Fish Cage Owner', 403);

        $decision = $this->abac->evaluate($user, $action, null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        return $user;
    }

    private function ownerCages(User $owner): Builder
    {
        return FishCage::query()->where('owner_user_id', $owner->id);
    }

    private function applicationStatus(string $status): string
    {
        return match ($status) {
            'Pending Verification' => 'Pending Review',
            'Active', 'Inactive' => 'Approved',
            'Correction Requested' => 'Requires Correction',
            'Rejected' => 'Rejected',
            default => $status,
        };
    }

    private function newApplicationReference(): string
    {
        do {
            $reference = 'FC-'.now()->format('Y').'-'.Str::upper(Str::random(6));
        } while (FishCage::query()->where('cage_code', $reference)->exists());

        return $reference;
    }
}

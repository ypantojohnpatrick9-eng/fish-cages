<?php

namespace App\Http\Controllers;

use App\Models\FishCage;
use App\Models\FishCageDocument;
use App\Models\FishCageRegistrationDecision;
use App\Models\FishSpecies;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FishCageController extends Controller
{
    private const OTHER_SPECIES = '__other__';

    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $decision = $this->abac->evaluate($user, 'view_registry', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        if ($user->role === 'Fish Cage Owner') {
            return redirect()->route('my-fish-cages');
        }

        $records = $this->visibleCages($user)
            ->with([
                'registrationDecisions' => fn ($query) => $query->latest()->with('actor:id,name'),
                'documents:id,fish_cage_id,original_name,mime_type,size,created_at',
            ])
            ->latest('id')
            ->get();

        return Inertia::render('fish-cage-registry', [
            'records' => $records,
            'speciesOptions' => $this->activeSpecies(),
            'canCreate' => $this->abac->evaluate($user, 'create', null, $request)['decision'] === 'PERMIT',
            'canApprove' => $this->abac->evaluate($user, 'approve', null, $request)['decision'] === 'PERMIT',
        ]);
    }

    public function map(Request $request): Response
    {
        $user = $request->user();
        $decision = $this->abac->evaluate($user, 'view_map', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $cages = $this->visibleCages($user)
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->with([
                'registrationDecisions' => fn ($query) => $query
                    ->latest()
                    ->with('actor:id,name'),
                'documents:id,fish_cage_id,original_name,mime_type,size,created_at',
            ])
            ->latest('id')
            ->get();

        $missingCoordinates = $this->visibleCages($user)
            ->where(function ($query) {
                $query->whereNull('latitude')
                    ->orWhereNull('longitude');
            })
            ->count();

        return Inertia::render('fish-cage-map', [
            'cages' => $cages,
            'missingCoordinates' => $missingCoordinates,
            'canUpdateCoordinates' => $this->abac->evaluate($user, 'update', null, $request)['decision'] === 'PERMIT',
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

    public function store(Request $request)
    {
        $decision = $this->abac->evaluate($request->user(), 'create', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $activeSpecies = $this->activeSpecies();
        $validated = $request->validate([
            'cage_code' => ['required', 'string', 'max:40', 'unique:fish_cages,cage_code'],
            'owner_name' => ['required', 'string', 'max:150'],
            'contact' => ['nullable', 'string', 'max:50'],
            'barangay' => ['required', 'string', 'max:100'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'cage_type' => ['required', 'string', 'max:100'],
            'species' => [
                'required',
                'string',
                Rule::in([...$activeSpecies, self::OTHER_SPECIES]),
            ],
            'custom_species' => [
                'required_if:species,'.self::OTHER_SPECIES,
                'nullable',
                'string',
                'max:100',
                'regex:/^[\pL\pM][\pL\pM0-9\s().,&\x27-]*$/u',
            ],
            'dimensions' => ['nullable', 'string', 'max:100'],
            'registration_date' => ['required', 'date'],
            'supporting_documents' => ['nullable', 'array', 'max:5'],
            'supporting_documents.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);
        $validated = $this->resolveSpecies($validated, $activeSpecies);
        $validated['location'] = $validated['barangay'];
        $files = $request->file('supporting_documents', []);

        $fishCage = DB::transaction(function () use ($request, $validated, $files) {
            if ($request->user()->role === 'Fish Cage Owner') {
                $validated['owner_name'] = $request->user()->name;
            }
            $validated['owner_user_id'] = $request->user()->id;
            $validated['status'] = 'Pending Verification';
            unset($validated['supporting_documents']);

            $fishCage = FishCage::create($validated);
            FishCageRegistrationDecision::create([
                'fish_cage_id' => $fishCage->id,
                'actor_user_id' => $request->user()->id,
                'previous_status' => null,
                'status' => 'Pending Verification',
                'notes' => 'Registration submitted.',
            ]);

            foreach ($files as $file) {
                $storedPath = $file->store('fish-cage-documents', 'local');
                FishCageDocument::create([
                    'fish_cage_id' => $fishCage->id,
                    'uploaded_by' => $request->user()->id,
                    'original_name' => $file->getClientOriginalName(),
                    'stored_path' => $storedPath,
                    'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
                    'size' => $file->getSize() ?: 0,
                ]);
            }

            return $fishCage;
        });

        return back()->with('success', 'Fish cage registration submitted.');
    }

    public function update(Request $request, FishCage $fishCage)
    {
        $decision = $this->abac->evaluate($request->user(), 'update', $fishCage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        if (
            $request->user()->role === 'Fish Cage Owner'
            && in_array($fishCage->status, ['Active', 'Inactive'], true)
        ) {
            abort(403, 'Approved fish cage records may not be edited by the owner.');
        }

        $activeSpecies = $this->activeSpecies();
        $validated = $request->validate([
            'owner_name' => ['sometimes', 'required', 'string', 'max:150'],
            'contact' => ['nullable', 'string', 'max:50'],
            'barangay' => ['sometimes', 'required', 'string', 'max:100'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'cage_type' => ['sometimes', 'required', 'string', 'max:100'],
            'species' => [
                'sometimes',
                'required',
                'string',
                Rule::in([
                    ...$activeSpecies,
                    $fishCage->species,
                    self::OTHER_SPECIES,
                ]),
            ],
            'custom_species' => [
                'required_if:species,'.self::OTHER_SPECIES,
                'nullable',
                'string',
                'max:100',
                'regex:/^[\pL\pM][\pL\pM0-9\s().,&\x27-]*$/u',
            ],
            'dimensions' => ['nullable', 'string', 'max:100'],
        ]);
        $validated = $this->resolveSpecies($validated, $activeSpecies, $fishCage->species);
        DB::transaction(function () use ($request, $fishCage, $validated) {
            $previousStatus = $fishCage->status;
            $fishCage->update($validated);

            if (
                $request->user()->role === 'Fish Cage Owner'
                && in_array($previousStatus, ['Correction Requested', 'Rejected'], true)
            ) {
                $fishCage->update(['status' => 'Pending Verification']);
                FishCageRegistrationDecision::create([
                    'fish_cage_id' => $fishCage->id,
                    'actor_user_id' => $request->user()->id,
                    'previous_status' => $previousStatus,
                    'status' => 'Pending Verification',
                    'notes' => 'The owner corrected and resubmitted the registration.',
                ]);
            }
        });

        return back()->with('success', 'Fish cage record updated.');
    }

    public function destroy(Request $request, FishCage $fishCage)
    {
        $decision = $this->abac->evaluate($request->user(), 'delete', $fishCage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $fishCage->delete();

        return back()->with('success', 'Fish cage record deleted.');
    }

    public function approve(Request $request, FishCage $fishCage)
    {
        $decision = $this->abac->evaluate($request->user(), 'approve', $fishCage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $validated = $request->validate([
            'status' => ['required', 'in:Active,Inactive,Rejected,Correction Requested'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($request, $fishCage, $validated) {
            $previousStatus = $fishCage->status;
            $fishCage->update(['status' => $validated['status']]);
            FishCageRegistrationDecision::create([
                'fish_cage_id' => $fishCage->id,
                'actor_user_id' => $request->user()->id,
                'previous_status' => $previousStatus,
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return back()->with('success', 'Registration decision saved.');
    }

    public function verify(Request $request, FishCage $fishCage)
    {
        $decision = $this->abac->evaluate($request->user(), 'verify', $fishCage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        DB::transaction(function () use ($request, $fishCage) {
            $previousStatus = $fishCage->status;
            $fishCage->update(['status' => 'Active']);
            FishCageRegistrationDecision::create([
                'fish_cage_id' => $fishCage->id,
                'actor_user_id' => $request->user()->id,
                'previous_status' => $previousStatus,
                'status' => 'Active',
                'notes' => 'Fish cage verified.',
            ]);
        });

        return back()->with('success', 'Fish cage verified.');
    }

    public function downloadDocument(Request $request, FishCageDocument $document): StreamedResponse
    {
        $fishCage = $document->cage;
        $decision = $this->abac->evaluate($request->user(), 'view', $fishCage, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        abort_unless(Storage::disk('local')->exists($document->stored_path), 404);

        return Storage::disk('local')->download($document->stored_path, $document->original_name);
    }

    private function activeSpecies(): array
    {
        return FishSpecies::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->pluck('name')
            ->all();
    }

    private function resolveSpecies(
        array $validated,
        array $activeSpecies,
        ?string $currentSpecies = null,
    ): array {
        if (($validated['species'] ?? null) === self::OTHER_SPECIES) {
            $customSpecies = trim($validated['custom_species'] ?? '');
            $duplicatesActiveSpecies = collect($activeSpecies)->contains(
                fn (string $species) => strcasecmp($species, $customSpecies) === 0,
            );

            if (
                $duplicatesActiveSpecies
                && strcasecmp((string) $currentSpecies, $customSpecies) !== 0
            ) {
                throw ValidationException::withMessages([
                    'custom_species' => 'Select this species from the list instead.',
                ]);
            }

            $validated['species'] = $customSpecies;
        }

        unset($validated['custom_species']);

        return $validated;
    }
}

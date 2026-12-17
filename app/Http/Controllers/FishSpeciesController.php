<?php

namespace App\Http\Controllers;

use App\Models\FishSpecies;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FishSpeciesController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $this->authorizeAdministrator($request);

        return Inertia::render('fish-species', [
            'species' => FishSpecies::query()->orderBy('name')->get([
                'id',
                'name',
                'is_active',
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizeAdministrator($request);
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[\pL\pM][\pL\pM0-9\s().,&\x27-]*$/u',
            ],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $name = trim($validated['name']);
        $this->ensureUniqueName($name);

        FishSpecies::create([
            'name' => $name,
            'normalized_name' => Str::lower($name),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', 'Fish species added.');
    }

    public function update(Request $request, FishSpecies $fishSpecies): RedirectResponse
    {
        $this->authorizeAdministrator($request);
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[\pL\pM][\pL\pM0-9\s().,&\x27-]*$/u',
            ],
            'is_active' => ['required', 'boolean'],
        ]);

        $name = trim($validated['name']);
        $this->ensureUniqueName($name, $fishSpecies);
        $fishSpecies->update([
            'name' => $name,
            'normalized_name' => Str::lower($name),
            'is_active' => $validated['is_active'],
        ]);

        return back()->with('success', 'Fish species updated.');
    }

    private function authorizeAdministrator(Request $request): void
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->role === 'Administrator', 403);

        $decision = $this->abac->evaluate($user, 'manage_fish_species', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
    }

    private function ensureUniqueName(string $name, ?FishSpecies $currentSpecies = null): void
    {
        if (strcasecmp($name, 'Other') === 0) {
            throw ValidationException::withMessages([
                'name' => '"Other" is reserved for custom species entries.',
            ]);
        }

        $query = FishSpecies::query()
            ->where('normalized_name', Str::lower($name));

        if ($currentSpecies) {
            $query->where('id', '!=', $currentSpecies->id);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'name' => 'A fish species with this name already exists.',
            ]);
        }
    }
}

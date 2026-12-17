<?php

namespace App\Http\Controllers;

use App\Models\AdministrativeActivityLog;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class UserAttributeController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $decision = $this->abac->evaluate($request->user(), 'manage_users', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        return Inertia::render('user-management', [
            'users' => User::query()->orderBy('name')->get([
                'id', 'name', 'email', 'role', 'department', 'position', 'assigned_area', 'account_status',
            ]),
            'activityLogs' => AdministrativeActivityLog::query()
                ->with(['actor:id,name', 'subject:id,name'])
                ->latest()
                ->limit(25)
                ->get(),
        ]);
    }

    public function ownerAccounts(Request $request): Response
    {
        $decision = $this->abac->evaluate($request->user(), 'view_owner_accounts', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        return Inertia::render('owner-accounts', [
            'accounts' => User::query()
                ->where('role', 'Fish Cage Owner')
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'account_status', 'created_at']),
        ]);
    }

    public function storeOwnerAccount(Request $request)
    {
        $currentUser = $request->user();
        $decision = $this->abac->evaluate($currentUser, 'create_owner_account', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $request->merge(['email' => Str::lower((string) $request->input('email'))]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
            'password_confirmation' => ['required', 'string'],
        ]);

        DB::transaction(function () use ($currentUser, $validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => Str::lower($validated['email']),
                'password' => Hash::make($validated['password']),
                'role' => 'Fish Cage Owner',
                'department' => 'External',
                'position' => 'Owner',
                'assigned_area' => 'Malalag Bay',
                'account_status' => 'Active',
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();

            AdministrativeActivityLog::create([
                'actor_user_id' => $currentUser->id,
                'subject_user_id' => $user->id,
                'action' => 'Owner account created',
                'details' => 'Role: Fish Cage Owner; Status: Active',
            ]);
        });

        return back()->with('success', 'Owner account created.');
    }

    public function store(Request $request)
    {
        $currentUser = $request->user();
        $decision = $this->abac->evaluate($currentUser, 'manage_users', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
            'role' => ['required', 'in:Administrator,Municipal Fisheries Officer,Fisheries Inspector,Fish Cage Owner'],
            'department' => ['nullable', 'string', 'max:100'],
            'position' => ['nullable', 'string', 'max:100'],
            'assigned_area' => ['nullable', 'string', 'max:255'],
            'account_status' => ['required', 'in:Active,Disabled'],
        ]);

        DB::transaction(function () use ($currentUser, $validated) {
            $user = User::create([
                ...$validated,
                'password' => Hash::make($validated['password']),
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();
            AdministrativeActivityLog::create([
                'actor_user_id' => $currentUser->id,
                'subject_user_id' => $user->id,
                'action' => 'User created',
                'details' => 'Role: '.$user->role.'; Status: '.$user->account_status,
            ]);
        });

        return back()->with('success', 'User created.');
    }

    public function update(Request $request, User $user)
    {
        $currentUser = $request->user();
        $decision = $this->abac->evaluate($currentUser, 'manage_users', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $validated = $request->validate([
            'role' => ['required', 'in:Administrator,Municipal Fisheries Officer,Fisheries Inspector,Fish Cage Owner'],
            'department' => ['nullable', 'string', 'max:100'],
            'position' => ['nullable', 'string', 'max:100'],
            'assigned_area' => ['nullable', 'string', 'max:255'],
            'account_status' => ['required', 'in:Active,Disabled'],
        ]);
        if ($currentUser->id === $user->id) {
            abort_if(
                $validated['role'] !== $user->role || $validated['account_status'] !== $user->account_status,
                403,
                'You cannot change your own role or account status.',
            );
        }
        $user->update($validated);
        $details = collect($user->getChanges())
            ->keys()
            ->map(fn (string $field) => $field)
            ->implode(', ');
        AdministrativeActivityLog::create([
            'actor_user_id' => $currentUser->id,
            'subject_user_id' => $user->id,
            'action' => 'User attributes updated',
            'details' => $details !== '' ? 'Changed: '.$details : null,
        ]);

        return back()->with('success', 'User attributes updated.');
    }
}

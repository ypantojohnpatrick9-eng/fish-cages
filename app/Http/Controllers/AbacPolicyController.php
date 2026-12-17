<?php

namespace App\Http\Controllers;

use App\Models\AbacPolicy;
use App\Models\FishCage;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbacPolicyController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $decision = $this->abac->evaluate($request->user(), 'manage_policies', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        return Inertia::render('abac-policies', [
            'policies' => AbacPolicy::query()->latest('id')->get(),
            'users' => User::query()->orderBy('name')->get(['id', 'name', 'role', 'account_status', 'assigned_area']),
        ]);
    }

    public function store(Request $request)
    {
        $decision = $this->abac->evaluate($request->user(), 'manage_policies', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:1000'],
            'effect' => ['required', 'in:Permit,Deny'],
            'enabled' => ['required', 'boolean'],
            'conditions' => ['nullable', 'array'],
        ]);
        AbacPolicy::create($validated);

        return back()->with('success', 'ABAC policy created.');
    }

    public function update(Request $request, AbacPolicy $policy)
    {
        $decision = $this->abac->evaluate($request->user(), 'manage_policies', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:1000'],
            'effect' => ['sometimes', 'required', 'in:Permit,Deny'],
            'enabled' => ['sometimes', 'required', 'boolean'],
            'conditions' => ['nullable', 'array'],
        ]);
        $policy->update($validated);

        return back()->with('success', 'ABAC policy updated.');
    }

    public function destroy(Request $request, AbacPolicy $policy)
    {
        $decision = $this->abac->evaluate($request->user(), 'manage_policies', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $policy->delete();

        return back()->with('success', 'ABAC policy deleted.');
    }

    public function test(Request $request)
    {
        $decision = $this->abac->evaluate($request->user(), 'manage_policies', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'action' => ['required', 'in:view,create,update,delete,approve,verify'],
            'fish_cage_id' => ['nullable', 'exists:fish_cages,id'],
        ]);
        $subject = User::findOrFail($validated['user_id']);
        $fishCage = isset($validated['fish_cage_id']) ? FishCage::findOrFail($validated['fish_cage_id']) : null;
        $result = $this->abac->evaluate($subject, $validated['action'], $fishCage, $request);

        return back()->with('policy_test', $result);
    }
}

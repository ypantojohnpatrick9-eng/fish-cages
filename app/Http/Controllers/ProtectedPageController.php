<?php

namespace App\Http\Controllers;

use App\Services\AbacAuthorizationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProtectedPageController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function dashboard(Request $request): Response
    {
        return $this->render($request, 'view_dashboard', 'dashboard');
    }

    public function monitoring(Request $request): Response
    {
        return $this->render($request, 'view_monitoring', 'cage-monitoring');
    }

    public function inspections(Request $request): Response
    {
        return $this->render($request, 'view_inspections', 'inspection-management');
    }

    public function reports(Request $request): Response
    {
        return $this->render($request, 'view_reports', 'reports');
    }

    private function render(Request $request, string $action, string $component): Response
    {
        $decision = $this->abac->evaluate($request->user(), $action, null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        return Inertia::render($component);
    }
}

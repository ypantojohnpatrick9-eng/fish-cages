<?php

namespace App\Http\Controllers;

use App\Models\AccessLog;
use App\Services\AbacAuthorizationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccessLogController extends Controller
{
    public function __construct(private AbacAuthorizationService $abac) {}

    public function index(Request $request): Response
    {
        $decision = $this->abac->evaluate($request->user(), 'view_access_logs', null, $request);
        abort_unless($decision['decision'] === 'PERMIT', 403, $decision['reason']);

        return Inertia::render('access-logs', [
            'logs' => AccessLog::query()->with('user:id,name')->latest()->get(),
        ]);
    }
}

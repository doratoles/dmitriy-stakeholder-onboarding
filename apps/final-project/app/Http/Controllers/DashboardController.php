<?php

namespace App\Http\Controllers;

use App\Models\Interaction;
use App\Models\Stakeholder;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalStakeholders = Stakeholder::query()->count();
        $highInfluenceCount = Stakeholder::query()->where('influence', '>=', 4)->count();
        $interactionsLastDays = Interaction::query()
            ->where('occurred_at', '>=', now()->subDays(30))
            ->count();

        $recentInteractions = Interaction::query()
            ->with(['stakeholder:id,name', 'user:id,name'])
            ->latest('occurred_at')
            ->take(5)
            ->get()
            ->map(fn (Interaction $interaction) => [
                'id' => $interaction->id,
                'type' => $interaction->type,
                'occurred_at' => $interaction->occurred_at->format('Y-m-d\TH:i'),
                'summary' => $interaction->summary,
                'stakeholder_name' => $interaction->stakeholder->name,
                'stakeholder_id' => $interaction->stakeholder->id,
                'user_name' => $interaction->user->name,
            ]);

        return Inertia::render('dashboard', [
            'metrics' => [
                'totalStakeholders' => $totalStakeholders,
                'highInfluenceCount' => $highInfluenceCount,
                'interactionsLastDays' => $interactionsLastDays,
            ],
            'recentInteractions' => $recentInteractions,
        ]);
    }
}

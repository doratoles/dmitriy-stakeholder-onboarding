<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreStakeholderRequest;
use App\Http\Requests\UpdateStakeholderRequest;
use App\Models\Interaction;
use App\Models\Organization;
use App\Models\Stakeholder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class StakeholderController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Stakeholder::class);

        $query = Stakeholder::query()->with(['organization:id,name', 'owner:id,name']);

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role') && $request->input('role') !== 'All') {
            $query->where('role', $request->input('role'));
        }

        if ($request->filled('organization_id') && $request->input('organization_id') !== 'All') {
            $query->where('organization_id', $request->input('organization_id'));
        }

        if ($request->filled('influence') && $request->input('influence') !== 'All') {
            $query->where('influence', $request->input('influence'));
        }

        $user = $request->user();

        $stakeholders = $query
            ->orderedByInfluence()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Stakeholder $sh) => [
                'id' => $sh->id,
                'name' => $sh->name,
                'email' => $sh->email,
                'role' => $sh->role,
                'influence' => $sh->influence,
                'organization' => $sh->organization->name,
                'organization_id' => $sh->organization_id,
                'owner_name' => $sh->owner->name,
                'can' => [
                    'update' => $user ? $user->can('update', $sh) : false,
                    'delete' => $user ? $user->can('delete', $sh) : false,
                ],
            ]);

        return Inertia::render('stakeholders/StakeholdersList', [
            'stakeholders' => $stakeholders,
            'filters' => [
                'search' => $request->input('search', ''),
                'role' => $request->input('role', ''),
                'organization_id' => $request->input('organization_id', ''),
                'influence' => $request->input('influence', ''),
            ],
            'availableRoles' => Stakeholder::ROLES,
            'availableOrganizations' => Organization::query()->get(['id', 'name']),
        ]);
    }

    public function show(Stakeholder $stakeholder): Response
    {
        Gate::authorize('view', $stakeholder);

        $stakeholder->load([
            'organization:id,name,domain',
            'owner:id,name,email,last_seen_at',
            'interactions.user:id,name',
        ]);

        $now = now('Europe/Kyiv');
        $ownerLastSeen = $stakeholder->owner?->last_seen_at?->setTimezone('Europe/Kyiv');
        $ownerIsOnline = $ownerLastSeen !== null
            && abs($ownerLastSeen->diffInSeconds($now)) <= 300;

        $user = request()->user();

        return Inertia::render('stakeholders/StakeholderDetail', [
            'stakeholder' => [
                'id' => $stakeholder->id,
                'name' => $stakeholder->name,
                'email' => $stakeholder->email,
                'role' => $stakeholder->role,
                'influence' => $stakeholder->influence,
                'active' => $stakeholder->active,
                'notes' => $stakeholder->notes,
                'organization' => $stakeholder->organization,
                'owner' => [
                    'id' => $stakeholder->owner->id,
                    'name' => $stakeholder->owner->name,
                    'email' => $stakeholder->owner->email,
                    'last_seen_at' => $ownerLastSeen?->toDateTimeString(),
                ],
                'owner_is_online' => $ownerIsOnline,
                'can' => [
                    'update' => $user ? $user->can('update', $stakeholder) : false,
                    'delete' => $user ? $user->can('delete', $stakeholder) : false,
                ],
            ],
            'interactions' => $stakeholder->interactions->map(fn (Interaction $i) => [
                'id' => $i->id,
                'type' => $i->type,
                'occurred_at' => $i->occurred_at->format('Y-m-d H:i'),
                'summary' => $i->summary,
                'user_name' => $i->user->name,
                'can' => [
                    'update' => $user ? $user->can('update', $i) : false,
                    'delete' => $user ? $user->can('delete', $i) : false,
                ],
            ]),
            'interactionTypes' => Interaction::TYPES,
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        if ($request->user()->cannot('create', Stakeholder::class)) {
            return redirect()
                ->route('stakeholders.index')
                ->with('error', 'Помилка 403: у вас недостатньо прав для створення стейкхолдера.');
        }

        return Inertia::render('stakeholders/CreateStakeholder', [
            'availableRoles' => Stakeholder::ROLES,
            'availableOrganizations' => Organization::query()->get(['id', 'name']),
        ]);
    }

    public function store(StoreStakeholderRequest $request): RedirectResponse
    {
        Gate::authorize('create', Stakeholder::class);

        $data = $request->validated();
        $data['owner_id'] = $request->user()->id;

        $stakeholder = Stakeholder::create($data);

        return redirect()->route('stakeholders.show', $stakeholder->id)
            ->with('success', 'Стейкхолдера успішно створено');
    }

    public function edit(Stakeholder $stakeholder): Response
    {
        Gate::authorize('update', $stakeholder);

        return Inertia::render('stakeholders/EditStakeholder', [
            'stakeholder' => $stakeholder,
            'availableRoles' => Stakeholder::ROLES,
            'availableOrganizations' => Organization::query()->get(['id', 'name']),
        ]);
    }

    public function update(UpdateStakeholderRequest $request, Stakeholder $stakeholder): RedirectResponse
    {
        Gate::authorize('update', $stakeholder);

        $stakeholder->update($request->validated());

        return redirect()->route('stakeholders.show', $stakeholder->id)
            ->with('success', 'Дані стейкхолдера оновлено');
    }

    public function destroy(Stakeholder $stakeholder): RedirectResponse
    {
        Gate::authorize('delete', $stakeholder);

        $stakeholder->delete();

        return redirect()->route('stakeholders.index')
            ->with('success', 'Стейкхолдера видалено');
    }
}

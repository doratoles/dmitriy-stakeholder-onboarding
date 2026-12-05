<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInteractionRequest;
use App\Http\Requests\UpdateInteractionRequest;
use App\Models\Interaction;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class InteractionController extends Controller
{
    public function store(StoreInteractionRequest $request): RedirectResponse
    {
        if ($request->user()->cannot('create', Interaction::class)) {
            return redirect()
                ->route('stakeholders.show', $request->stakeholder_id)
                ->with('error', 'Помилка 403: у вас недостатньо прав для створення взаємодії.');
        }

        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        Interaction::create($data);

        return redirect()->route('stakeholders.show', $data['stakeholder_id'])
            ->with('success', 'Взаємодію успішно зафіксовано');
    }

    public function edit(Interaction $interaction): Response
    {
        Gate::authorize('update', $interaction);

        return Inertia::render('interactions/EditInteraction', [
            'interaction' => [
                'id' => $interaction->id,
                'stakeholder_id' => $interaction->stakeholder_id,
                'type' => $interaction->type,
                'occurred_at' => $interaction->occurred_at->format('Y-m-d\TH:i'),
                'summary' => $interaction->summary,
            ],
            'interactionTypes' => Interaction::TYPES,
        ]);
    }

    public function update(UpdateInteractionRequest $request, Interaction $interaction): RedirectResponse
    {
        Gate::authorize('update', $interaction);

        $interaction->update($request->validated());

        return redirect()->route('stakeholders.show', $interaction->stakeholder_id)
            ->with('success', 'Запис взаємодії оновлено');
    }

    public function destroy(Interaction $interaction): RedirectResponse
    {
        Gate::authorize('delete', $interaction);

        $stakeholderId = $interaction->stakeholder_id;
        $interaction->delete();

        return redirect()->route('stakeholders.show', $stakeholderId)
            ->with('success', 'Взаємодію видалено');
    }
}

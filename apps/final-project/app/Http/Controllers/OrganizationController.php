<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOrganizationRequest;
use App\Http\Requests\UpdateOrganizationRequest;
use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function index(): Response
    {
        $organizations = Organization::query()
            ->withCount('stakeholders')
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('organizations/OrganizationsList', [
            'organizations' => $organizations,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('organizations/CreateOrganization', []);
    }

    public function show(Organization $organization): RedirectResponse|Response
    {
        return redirect()->route('organizations.edit', $organization->id);
    }

    public function store(StoreOrganizationRequest $request): RedirectResponse
    {
        Organization::create($request->validated());

        return redirect()->route('organizations.index')->with('success', 'Організацію успішно додано');
    }

    public function edit(Organization $organization): Response
    {
        return Inertia::render('organizations/EditOrganization', [
            'organization' => $organization,
        ]);
    }

    public function update(UpdateOrganizationRequest $request, Organization $organization): RedirectResponse
    {
        $organization->update($request->validated());

        return redirect()->route('organizations.index')->with('success', 'Дані організації оновлено');
    }

    public function destroy(Organization $organization): RedirectResponse
    {
        $organization->delete();

        return redirect()->route('organizations.index')->with('success', 'Організацію видалено');
    }
}

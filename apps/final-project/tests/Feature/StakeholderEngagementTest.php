<?php

namespace Tests\Feature;

use App\Models\Interaction;
use App\Models\Organization;
use App\Models\Stakeholder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StakeholderEngagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_from_all_core_routes(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/stakeholders')->assertRedirect('/login');
        $this->get('/organizations')->assertRedirect('/login');
    }

    public function test_authenticated_user_can_view_dashboard_with_proper_metrics_and_recent_interactions(): void
    {
        $user = User::factory()->create();
        $org = Organization::factory()->create();

        $sh1 = Stakeholder::factory()->create(['organization_id' => $org->id, 'owner_id' => $user->id, 'influence' => 5]);
        $sh2 = Stakeholder::factory()->create(['organization_id' => $org->id, 'owner_id' => $user->id, 'influence' => 4]);
        Stakeholder::factory()->create(['organization_id' => $org->id, 'owner_id' => $user->id, 'influence' => 2]);

        Interaction::factory()->create(['stakeholder_id' => $sh1->id, 'user_id' => $user->id, 'occurred_at' => now()->subDays(5)]);
        Interaction::factory()->create(['stakeholder_id' => $sh2->id, 'user_id' => $user->id, 'occurred_at' => now()->subDays(40)]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('metrics.totalStakeholders', 3)
                ->where('metrics.highInfluenceCount', 2)
                ->where('metrics.interactionsLastDays', 1)
                ->has('recentInteractions', 2)
            );
    }

    public function test_stakeholders_index_filters_and_pagination(): void
    {
        $user = User::factory()->create();
        $orgA = Organization::factory()->create(['name' => 'Alfa Corp']);
        $orgB = Organization::factory()->create(['name' => 'Beta Systems']);

        Stakeholder::factory()->create([
            'organization_id' => $orgA->id,
            'owner_id' => $user->id,
            'name' => 'Антон Шевченко',
            'email' => 'anton@alfa.com',
            'role' => 'Tech Lead / Розробник',
            'influence' => 5,
        ]);

        Stakeholder::factory()->create([
            'organization_id' => $orgB->id,
            'owner_id' => $user->id,
            'name' => 'Богдан Хмель',
            'email' => 'bogdan@beta.com',
            'role' => 'Інвестор',
            'influence' => 3,
        ]);

        $this->actingAs($user)
            ->get('/stakeholders?search=Шевченко')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('stakeholders/StakeholdersList')
                ->has('stakeholders.data', 1)
                ->where('stakeholders.data.0.name', 'Антон Шевченко')
            );

        $this->actingAs($user)
            ->get("/stakeholders?organization_id={$orgB->id}&role=Інвестор")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('stakeholders/StakeholdersList')
                ->has('stakeholders.data', 1)
                ->where('stakeholders.data.0.name', 'Богдан Хмель')
            );
    }

    public function test_user_can_create_stakeholder_with_valid_data(): void
    {
        $user = User::factory()->create();
        $org = Organization::factory()->create();

        $payload = [
            'organization_id' => $org->id,
            'name' => 'Дарина Коваль',
            'email' => 'daryna@company.com',
            'role' => 'Product Manager',
            'influence' => 4,
            'active' => true,
            'notes' => 'Ключовий контакт',
        ];

        $res = $this->actingAs($user)->post('/stakeholders', $payload);

        $stakeholder = Stakeholder::where('email', 'daryna@company.com')->firstOrFail();
        $res->assertRedirect("/stakeholders/{$stakeholder->id}");

        $this->assertDatabaseHas('stakeholders', [
            'id' => $stakeholder->id,
            'owner_id' => $user->id,
            'name' => 'Дарина Коваль',
        ]);
    }

    public function test_validation_prevents_invalid_stakeholder_creation(): void
    {
        $user = User::factory()->create();

        $res = $this->actingAs($user)->post('/stakeholders', [
            'name' => '',
            'email' => 'not-an-email',
            'role' => 'NonExistentRole',
            'influence' => 10,
        ]);

        $res->assertSessionHasErrors(['name', 'email', 'role', 'influence', 'organization_id']);
        $this->assertDatabaseCount('stakeholders', 0);
    }

    public function test_owner_and_admin_can_update_stakeholder_but_stranger_cannot(): void
    {
        $owner = User::factory()->create();
        $stranger = User::factory()->create();
        $admin = User::factory()->create(['email' => 'superadmin@system.test']);
        $org = Organization::factory()->create();

        $stakeholder = Stakeholder::factory()->create([
            'organization_id' => $org->id,
            'owner_id' => $owner->id,
            'name' => 'Оригінальне Ім\'я',
        ]);

        $this->actingAs($stranger)
            ->put("/stakeholders/{$stakeholder->id}", [
                'organization_id' => $org->id,
                'name' => 'Хакер',
                'email' => $stakeholder->email,
                'role' => $stakeholder->role,
                'influence' => 3,
            ])
            ->assertForbidden();

        $this->actingAs($owner)
            ->put("/stakeholders/{$stakeholder->id}", [
                'organization_id' => $org->id,
                'name' => 'Оновлено Власником',
                'email' => $stakeholder->email,
                'role' => $stakeholder->role,
                'influence' => 3,
            ])
            ->assertRedirect("/stakeholders/{$stakeholder->id}");

        $this->assertDatabaseHas('stakeholders', ['id' => $stakeholder->id, 'name' => 'Оновлено Власником']);

        $this->actingAs($admin)
            ->put("/stakeholders/{$stakeholder->id}", [
                'organization_id' => $org->id,
                'name' => 'Оновлено Адміном',
                'email' => $stakeholder->email,
                'role' => $stakeholder->role,
                'influence' => 5,
            ])
            ->assertRedirect("/stakeholders/{$stakeholder->id}");

        $this->assertDatabaseHas('stakeholders', ['id' => $stakeholder->id, 'name' => 'Оновлено Адміном']);
    }

    public function test_interaction_lifecycle_and_author_authorization(): void
    {
        $author = User::factory()->create();
        $stranger = User::factory()->create();
        $org = Organization::factory()->create();
        $stakeholder = Stakeholder::factory()->create(['organization_id' => $org->id, 'owner_id' => $author->id]);

        $createRes = $this->actingAs($author)->post('/interactions', [
            'stakeholder_id' => $stakeholder->id,
            'type' => 'Meeting',
            'occurred_at' => now()->format('Y-m-d H:i:s'),
            'summary' => 'Узгодили дорожню карту та релізний графік.',
        ]);

        $createRes->assertRedirect("/stakeholders/{$stakeholder->id}");
        $interaction = Interaction::where('stakeholder_id', $stakeholder->id)->firstOrFail();

        $this->actingAs($stranger)->delete("/interactions/{$interaction->id}")->assertForbidden();

        $this->actingAs($author)->delete("/interactions/{$interaction->id}")
            ->assertRedirect("/stakeholders/{$stakeholder->id}");

        $this->assertDatabaseMissing('interactions', ['id' => $interaction->id]);
    }

    public function test_missing_records_return_404(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/stakeholders/999')->assertNotFound();
        $this->actingAs($user)->get('/organizations/999')->assertNotFound();
        $this->actingAs($user)->get('/interactions/999/edit')->assertNotFound();
    }
}
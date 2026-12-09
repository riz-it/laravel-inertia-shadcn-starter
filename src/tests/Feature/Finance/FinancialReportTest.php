<?php

use App\Models\Expense;
use App\Models\Sale;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
    $this->seed([PermissionSeeder::class, RoleSeeder::class]);
});

test('finance pages and mutations require their own permissions', function (): void {
    $this->get(route('office.expenses.index'))->assertRedirect(route('login'));
    $viewer = User::factory()->create();
    $this->actingAs($viewer)->get(route('office.expenses.index'))->assertForbidden();
    $this->get(route('office.financial-report.index'))->assertForbidden();
    $this->get(route('office.financial-report.print', 'detail'))->assertForbidden();

    $viewer->givePermissionTo('expenses.view');
    $this->get(route('office.expenses.index'))->assertOk();
    $this->post(route('office.expenses.store'), [])->assertForbidden();
    $this->get(route('office.financial-report.index'))->assertForbidden();
});

test('expenses can be validated, updated, archived, restored and audited', function (): void {
    $admin = User::factory()->create()->assignRole('admin');
    $this->actingAs($admin)->post(route('office.expenses.store'), ['amount' => -1])
        ->assertSessionHasErrors(['spent_on', 'description', 'amount']);

    $data = ['spent_on' => '2026-12-08', 'description' => 'Kemasan butik', 'amount' => 15000];
    $this->post(route('office.expenses.store'), $data)->assertSessionHasNoErrors();
    $expense = Expense::query()->sole();

    $this->patch(route('office.expenses.update', $expense), [...$data, 'amount' => 18000])
        ->assertSessionHasNoErrors();
    $this->assertDatabaseHas('expenses', ['id' => $expense->id, 'amount' => 18000]);
    $this->delete(route('office.expenses.destroy', $expense))->assertRedirect();
    $this->assertSoftDeleted($expense);
    $this->get(route('office.expenses.index', ['archived' => 'yes', 'search' => 'kemasan']))
        ->assertInertia(fn (Assert $page) => $page->where('expenses.total', 1));
    $this->delete(route('office.expenses.force-delete', $expense))->assertForbidden();
    $this->patch(route('office.expenses.restore', $expense))->assertRedirect();
    $this->assertNotSoftDeleted($expense);

    foreach (['created', 'updated', 'deleted', 'restored'] as $event) {
        $this->assertDatabaseHas('activity_log', ['log_name' => 'expenses', 'causer_id' => $admin->id, 'event' => $event]);
    }

    $this->delete(route('office.expenses.destroy', $expense))->assertRedirect();
    $this->actingAs(User::factory()->create()->assignRole('super-admin'))
        ->delete(route('office.expenses.force-delete', $expense))->assertRedirect();
    $this->assertModelMissing($expense);
});

test('report uses net collected sales, excludes voids and archived expenses, and prints the complete period', function (): void {
    $admin = User::factory()->create()->assignRole('admin');

    foreach ([
        ['2026-12-08 23:58:00', 100000, null],
        ['2026-12-08 15:00:00', 50000, '2026-12-08 16:00:00'],
        ['2026-12-09 00:00:00', 35000, null],
    ] as [$timestamp, $amount, $voidedAt]) {
        $sale = new Sale([
            'cashier_id' => $admin->id, 'checkout_key' => Str::uuid()->toString(),
            'customer' => 'Pembeli butik', 'payment_method' => 'cash',
            'total' => $amount, 'paid' => $amount + 20000,
            'receipt_html' => '', 'receipt_text' => '', 'voided_at' => $voidedAt,
        ]);
        $sale->created_at = $timestamp;
        $sale->save();
    }

    Expense::query()->create(['spent_on' => '2026-12-08', 'description' => 'Kemasan butik', 'amount' => 12000]);
    Expense::query()->create(['spent_on' => '2026-12-08', 'description' => 'Arsip butik', 'amount' => 3000])->delete();
    Expense::query()->create(['spent_on' => '2026-12-07', 'description' => 'Biaya sebelumnya', 'amount' => 5000]);

    $filters = ['from' => '2026-12-08', 'to' => '2026-12-08', 'per_page' => 1, 'search' => 'butik'];
    $this->actingAs($admin)->get(route('office.financial-report.index', $filters))
        ->assertInertia(fn (Assert $page) => $page->component('office/financial-report/index')
            ->where('summary.income', 100000)
            ->where('summary.expenses', 12000)
            ->where('summary.balance', 88000)
            ->where('entries.total', 2)
            ->has('entries.data', 1));

    $this->get(route('office.financial-report.print', ['mode' => 'summary', ...$filters]))
        ->assertOk()->assertSee('88.000')->assertDontSee('Kemasan butik');
    $this->get(route('office.financial-report.print', ['mode' => 'detail', ...$filters]))
        ->assertOk()->assertSee('Kemasan butik')->assertSee('Pembeli butik')->assertDontSee('Arsip butik');
    $this->get(route('office.financial-report.print', 'other'))->assertNotFound();
});

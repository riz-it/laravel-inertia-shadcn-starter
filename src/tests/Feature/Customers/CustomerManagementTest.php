<?php

use App\Models\Customer;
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

test('office protects the directory and each customer mutation', function (): void {
    $record = Customer::query()->create(['identity' => 'name:nadia', 'name' => 'Nadia']);
    $this->get(route('office.customers.index'))->assertRedirect(route('login'));

    $cashier = User::factory()->create()->givePermissionTo('sales.create');
    $this->actingAs($cashier)->get(route('office.customers.index'))->assertForbidden();
    $this->post(route('office.customers.store'), ['name' => 'Tamu'])->assertForbidden();
    $this->patch(route('office.customers.update', $record), ['name' => 'Tamu'])->assertForbidden();
    $this->delete(route('office.customers.destroy', $record))->assertForbidden();
    $record->delete();
    $this->patch(route('office.customers.restore', $record))->assertForbidden();
    $this->delete(route('office.customers.force-delete', $record))->assertForbidden();
});

test('admin can edit, search, archive and restore customers with normalized numbers', function (): void {
    $admin = User::factory()->create()->assignRole('admin');
    $this->actingAs($admin)->post(route('office.customers.store'), [])->assertSessionHasErrors(['name', 'phone']);
    $this->post(route('office.customers.store'), [
        'name' => 'Nadia', 'phone' => '0812-3456-7890', 'address' => 'Jalan Melati',
    ])->assertSessionHasNoErrors();

    $customer = Customer::query()->sole();
    expect($customer->phone)->toBe('6281234567890');
    $this->post(route('office.customers.store'), [
        'name' => 'Duplikat', 'phone' => '+62 812 3456 7890',
    ])->assertSessionHasErrors('phone');
    $this->post(route('office.customers.store'), ['name' => 'Bella'])->assertSessionHasNoErrors();

    $this->get(route('office.customers.index', ['sort' => 'name', 'direction' => 'asc', 'per_page' => 1]))
        ->assertInertia(fn (Assert $page) => $page->component('office/customers/index')
            ->where('customers.total', 2)->where('customers.data.0.name', 'Bella'));

    foreach (['melati', 'nad', '0812-3456'] as $search) {
        $this->get(route('office.customers.index', ['search' => $search]))
            ->assertInertia(fn (Assert $page) => $page->where('customers.total', 1)->where('customers.data.0.id', $customer->id));
    }

    $this->patch(route('office.customers.update', $customer), [
        'name' => 'Nadia Putri', 'phone' => '081234567890', 'address' => 'Jalan Mawar',
    ])->assertSessionHasNoErrors();

    $lookup = route('office.sales.customers', ['search' => 'Nadia']);
    $this->getJson($lookup)->assertExactJson([['id' => $customer->id, 'name' => 'Nadia Putri', 'phone' => '6281234567890']]);
    $this->delete(route('office.customers.destroy', $customer))->assertRedirect();
    $this->getJson($lookup)->assertExactJson([]);
    $this->get(route('office.customers.index', ['archived' => 'yes']))
        ->assertInertia(fn (Assert $page) => $page->where('customers.total', 1)->where('customers.data.0.id', $customer->id));
    $this->delete(route('office.customers.force-delete', $customer))->assertForbidden();
    $this->patch(route('office.customers.restore', $customer))->assertRedirect();
    $this->getJson($lookup)->assertJsonCount(1);
    $this->delete(route('office.customers.destroy', $customer))->assertRedirect();
    $this->actingAs(User::factory()->create()->assignRole('super-admin'))
        ->delete(route('office.customers.force-delete', $customer))->assertRedirect();
    $this->assertModelMissing($customer);
});

test('migration imports recent completed sale contacts and leaves receipt snapshots intact', function (): void {
    $entry = [
        'cashier_id' => User::factory()->create()->id,
        'payment_method' => 'cash',
        'total' => 1000,
        'paid' => 1000,
        'receipt_html' => '<p>Nota</p>',
        'receipt_text' => 'Nota',
    ];
    foreach ([
        ['customer' => 'Nadia', 'phone' => '6281234567890'],
        ['customer' => 'Nadia Putri', 'phone' => '6281234567890'],
        ['customer' => 'Dibatalkan', 'voided_at' => now()],
        ['customer' => 'Bella'],
    ] as $contact) {
        Sale::query()->create([
            ...$entry, ...$contact, 'checkout_key' => (string) Str::uuid(),
        ]);
    }

    $migration = require database_path('migrations/2035_01_01_000010_create_customers_table.php');
    $migration->down();
    $migration->up();

    $this->assertDatabaseCount('customers', 2);
    $this->assertDatabaseHas('customers', ['name' => 'Nadia Putri', 'phone' => '6281234567890']);
    $this->assertDatabaseHas('customers', ['name' => 'Bella', 'phone' => null]);
    $this->assertDatabaseHas('sales', ['customer' => 'Nadia', 'receipt_text' => 'Nota']);
});

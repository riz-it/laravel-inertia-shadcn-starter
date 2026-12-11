<?php

use App\Models\Customer;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
    $this->seed([PermissionSeeder::class, RoleSeeder::class]);
});

test('office pos is guarded and a cashier cannot access management or reports', function (): void {
    foreach (['inventory.index', 'sales.create', 'sales.report', 'shop-profile.edit'] as $screen) {
        $this->get(route('office.'.$screen))->assertRedirect(route('login'));
    }

    $cashier = User::factory()->create();

    foreach (['inventory.index', 'sales.create', 'sales.report', 'shop-profile.edit'] as $screen) {
        $this->actingAs($cashier)->get(route('office.'.$screen))->assertForbidden();
    }

    $cashier->givePermissionTo('sales.create');
    $this->get(route('office.sales.create'))->assertInertia(fn (Assert $page) => $page->component('office/sales/create'));
    $this->get(route('office.sales.report'))->assertForbidden();
    $this->patch(route('office.shop-profile.update'), ['name' => 'Unauthorized'])->assertForbidden();
});

test('stock tracks each sku and supports adjustments, archive and restore', function (): void {
    $admin = User::factory()->create()->assignRole('admin');
    $details = ['sku' => 'BLUS-M', 'name' => 'Blus Linen', 'size' => 'M', 'color' => 'Putih', 'price' => 150000, 'stock_delta' => 8];
    $this->actingAs($admin)->post(route('office.inventory.store'), [])->assertSessionHasErrors(['sku', 'name', 'size', 'price', 'stock_delta']);
    $this->post(route('office.inventory.store'), $details)->assertSessionHasNoErrors();
    $variant = ProductVariant::query()->firstOrFail();
    $this->patch(route('office.inventory.update', $variant), [...$details, 'stock_delta' => -2])->assertSessionHasNoErrors();
    $this->patch(route('office.inventory.update', $variant), [...$details, 'stock_delta' => -7])->assertSessionHasErrors('stock_delta');
    expect($variant->refresh()->stock)->toBe(6);
    $this->delete(route('office.inventory.destroy', $variant))->assertRedirect();
    $this->assertSoftDeleted($variant);
    $this->get(route('office.inventory.index', ['archived' => 'yes', 'search' => 'blus']))
        ->assertInertia(fn (Assert $page) => $page->where('variants.total', 1));
    $this->patch(route('office.inventory.restore', $variant))->assertRedirect();
    expect($variant->refresh()->trashed())->toBeFalse();
    $this->delete(route('office.inventory.destroy', $variant))->assertRedirect();
    $this->delete(route('office.inventory.force-delete', $variant))->assertForbidden();
    $superAdmin = User::factory()->create()->assignRole('super-admin');
    $this->actingAs($superAdmin)->delete(route('office.inventory.force-delete', $variant))->assertSessionHasNoErrors();
    $this->assertModelMissing($variant);
});

test('inventory manages multiple private photos through the SKU lifecycle', function (): void {
    Storage::fake('local');
    $admin = User::factory()->create()->assignRole('super-admin');
    $details = ['sku' => 'FOTO-M', 'name' => 'Blus', 'size' => 'M', 'price' => 150000, 'stock_delta' => 2];
    $this->actingAs($admin)->post(route('office.inventory.store'), [
        ...$details,
        'description' => 'Linen dengan kancing depan',
        'cost_price' => 75000,
        'photos' => [UploadedFile::fake()->image('front.jpg'), UploadedFile::fake()->image('back.png')],
    ])->assertSessionHasNoErrors();

    $variant = ProductVariant::query()->firstOrFail();
    [$front, $back] = $variant->photo_paths;
    Storage::disk('local')->assertExists([$front, $back]);
    $photoUrl = route('office.inventory.photo', ['variant' => $variant, 'photo' => basename($front)]);
    $this->get(route('office.inventory.index'))->assertInertia(fn (Assert $page) => $page
        ->where('variants.data.0.cost_price', 75000)
        ->where('variants.data.0.description', 'Linen dengan kancing depan')
        ->has('variants.data.0.photos', 2)
        ->where('variants.data.0.photos.0.url', $photoUrl)
        ->missing('variants.data.0.photo_paths'));
    $this->get(route('office.inventory.index', ['search' => 'kancing depan']))
        ->assertInertia(fn (Assert $page) => $page->where('variants.total', 1));
    $this->get(route('office.sales.create'))->assertInertia(fn (Assert $page) => $page
        ->missing('variants.data.0.cost_price'));
    $this->get($photoUrl)->assertOk()->assertHeader('Content-Type', 'image/jpeg');
    $this->actingAs(User::factory()->create())->get($photoUrl)->assertForbidden();
    $this->actingAs($admin);
    $other = ProductVariant::query()->create(['sku' => 'OTHER', 'name' => 'Other', 'size' => 'L', 'price' => 1000]);
    $this->get(route('office.inventory.photo', ['variant' => $other, 'photo' => basename($front)]))->assertNotFound();

    $update = route('office.inventory.update', $variant);
    $this->patch($update, [...$details, 'stock_delta' => 0, 'cost_price' => -1])
        ->assertSessionHasErrors('cost_price');
    $this->post($update, [
        ...$details, '_method' => 'PATCH', 'stock_delta' => 0,
        'photos' => [UploadedFile::fake()->create('invalid.svg', 1, 'image/svg+xml')],
    ])->assertSessionHasErrors('photos.0');
    $this->post($update, [
        ...$details, '_method' => 'PATCH', 'stock_delta' => 0,
        'photos' => array_map(fn (int $index) => UploadedFile::fake()->image("photo-{$index}.jpg"), range(1, 4)),
    ])->assertSessionHasErrors('photos');
    expect(Storage::disk('local')->allFiles())->toHaveCount(2);

    $this->post($update, [
        ...$details, '_method' => 'PATCH', 'stock_delta' => 0,
        'remove_photos' => [basename($front)],
        'photos' => [UploadedFile::fake()->image('detail.jpg')],
    ])->assertSessionHasNoErrors();
    [$retained, $detail] = $variant->refresh()->photo_paths;
    expect($retained)->toBe($back)->and($variant->cost_price)->toBe(75000);
    $this->patch($update, [...$details, 'stock_delta' => 0, 'description' => '', 'cost_price' => ''])
        ->assertSessionHasNoErrors();
    expect($variant->refresh()->cost_price)->toBeNull()->and($variant->description)->toBeNull();
    Storage::disk('local')->assertMissing($front);
    $this->get($photoUrl)->assertNotFound();

    $this->delete(route('office.inventory.destroy', $variant))->assertRedirect();
    Storage::disk('local')->assertExists([$back, $detail]);
    $this->patch(route('office.inventory.restore', $variant))->assertRedirect();
    expect($variant->refresh()->photo_paths)->toBe([$back, $detail]);
    $this->delete(route('office.inventory.destroy', $variant))->assertRedirect();
    $this->delete(route('office.inventory.force-delete', $variant))->assertSessionHasNoErrors();
    Storage::disk('local')->assertMissing([$back, $detail]);
});

test('checkout snapshots variant values and receipt, is idempotent, and void restores stock', function (): void {
    $admin = User::factory()->create()->assignRole('admin');
    $this->actingAs($admin)->patch(route('office.shop-profile.update'), [
        'name' => 'Butik & Co', 'address' => 'Jl. Melati', 'phone' => '0211234',
        'template' => '<strong>{{nama_perusahaan}}</strong><p>{{daftar_barang}}</p><p>{{total}} / {{kembalian}}</p>',
    ])->assertSessionHasNoErrors();

    $small = ProductVariant::query()->create(['sku' => 'D-S', 'name' => '<Dress>', 'size' => 'S', 'stock' => 5, 'price' => 100000]);
    $medium = ProductVariant::query()->create(['sku' => 'D-M', 'name' => 'Dress', 'size' => 'M', 'stock' => 2, 'price' => 110000]);
    $checkout = [
        'checkout_key' => (string) Str::uuid(), 'customer' => 'Nina', 'phone' => '0812-3456-7890',
        'payment_method' => 'cash', 'paid' => 350000,
        'items' => [
            ['id' => $small->id, 'quantity' => 2, 'price' => 100000],
            ['id' => $medium->id, 'quantity' => 1, 'price' => 110000],
        ],
    ];

    $this->post(route('office.sales.store'), [...$checkout, 'paid' => 100])->assertSessionHasErrors('paid');
    $this->post(route('office.sales.store'), $checkout)->assertSessionHasNoErrors();
    $sale = Sale::query()->sole();
    $this->post(route('office.sales.store'), $checkout)->assertRedirect(route('office.sales.show', $sale));
    expect($sale->total)->toBe(310000)->and($sale->lines()->count())->toBe(2)
        ->and($sale->receipt_html)->toContain('Butik &amp; Co', '&lt;Dress&gt;', 'Rp40.000')
        ->and($sale->receipt_text)->toContain('Butik & Co', 'D-S', 'D-M')
        ->and($small->refresh()->stock)->toBe(3)->and($medium->refresh()->stock)->toBe(1);

    $this->get(route('office.sales.show', $sale))->assertInertia(
        fn (Assert $page) => $page->where('whatsapp', 'https://wa.me/6281234567890?text='.rawurlencode($sale->receipt_text)),
    );
    $this->get(route('office.dashboard'))->assertInertia(fn (Assert $page) => $page->where('today.revenue', 310000)->where('stock.variants', 2));
    $date = $sale->created_at->toDateString();
    $this->get(route('office.sales.report', ['method' => 'cash', 'from' => $date, 'to' => $date]))
        ->assertInertia(fn (Assert $page) => $page->where('summary.revenue', 310000)->where('sales.total', 1));
    $this->get(route('office.sales.report', ['method' => 'qris']))
        ->assertInertia(fn (Assert $page) => $page->where('summary.revenue', 0)->where('sales.total', 0));

    $this->patch(route('office.shop-profile.update'), ['name' => 'Nama Baru', 'template' => '<p>{{total}}</p>'])->assertSessionHasNoErrors();
    expect($sale->refresh()->receipt_html)->toContain('Butik &amp; Co');

    $anotherCashier = User::factory()->create()->givePermissionTo('sales.create');
    $this->actingAs($anotherCashier)->get(route('office.sales.show', $sale))->assertForbidden();
    $this->patch(route('office.sales.void', $sale))->assertForbidden();

    $this->actingAs($admin)->delete(route('office.inventory.destroy', $small))->assertRedirect();
    $this->patch(route('office.sales.void', $sale))->assertRedirect();
    $this->patch(route('office.sales.void', $sale))->assertRedirect();
    expect($small->refresh()->stock)->toBe(5)->and($medium->refresh()->stock)->toBe(2);
    $superAdmin = User::factory()->create()->assignRole('super-admin');
    $this->actingAs($superAdmin)->delete(route('office.inventory.force-delete', $small))->assertSessionHasErrors('variant');
    $this->assertSoftDeleted($small);
    $this->get(route('office.sales.report'))->assertInertia(fn (Assert $page) => $page->where('summary.revenue', 0)->where('sales.total', 1));
});

test('checkout rejects stale prices and insufficient stock and records noncash payments at total', function (): void {
    $cashier = User::factory()->create()->givePermissionTo('sales.create');
    $variant = ProductVariant::query()->create(['sku' => 'H-L', 'name' => 'Hijab', 'size' => 'L', 'stock' => 2, 'price' => 75000]);
    $base = ['checkout_key' => (string) Str::uuid(), 'payment_method' => 'qris'];
    $this->actingAs($cashier)->post(route('office.sales.store'), [
        ...$base, 'items' => [['id' => $variant->id, 'price' => 75000, 'quantity' => 3]],
    ])->assertSessionHasErrors('items');
    $this->post(route('office.sales.store'), [
        ...$base, 'items' => [['id' => $variant->id, 'price' => 70000, 'quantity' => 1]],
    ])->assertSessionHasErrors('items');
    $this->assertDatabaseCount('sales', 0);
    expect($variant->refresh()->stock)->toBe(2);

    $this->post(route('office.sales.store'), [
        ...$base, 'items' => [['id' => $variant->id, 'price' => 75000, 'quantity' => 2]],
    ])->assertSessionHasNoErrors();
    $sale = Sale::query()->sole();
    expect($sale->paid)->toBe(150000)->and($sale->payment_method)->toBe('qris')->and($variant->refresh()->stock)->toBe(0);
    $this->get(route('office.sales.show', $sale))->assertOk();
});

test('cashier can reuse past customer details by name or WhatsApp number', function (): void {
    $lookup = fn (string $search): string => route('office.sales.customers', ['search' => $search]);
    $this->get($lookup('Nina'))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->getJson($lookup('Nina'))->assertForbidden();

    $admin = User::factory()->create()->assignRole('admin');
    $cashier = User::factory()->create()->givePermissionTo('sales.create');
    $variant = ProductVariant::query()->create(['sku' => 'CUST-M', 'name' => 'Blus', 'size' => 'M', 'stock' => 6, 'price' => 50000]);
    $purchase = fn (array $contact): array => [
        'checkout_key' => (string) Str::uuid(),
        'payment_method' => 'qris',
        'items' => [['id' => $variant->id, 'price' => 50000, 'quantity' => 1]],
        ...$contact,
    ];

    $this->actingAs($admin);
    $this->post(route('office.sales.store'), $purchase(['customer' => 'Nina', 'phone' => '0812-3456-7890']))->assertSessionHasNoErrors();
    $this->post(route('office.sales.store'), $purchase(['customer' => 'Nina Putri', 'phone' => '+62 812 3456 7890']))->assertSessionHasNoErrors();
    $contact = Customer::query()->sole();
    expect($contact->name)->toBe('Nina');
    $this->post(route('office.sales.store'), $purchase(['customer' => 'Nina Lain', 'phone' => '081298765432']))->assertSessionHasNoErrors();
    Customer::query()->where('name', 'Nina Lain')->firstOrFail()->delete();
    $this->post(route('office.sales.store'), $purchase(['customer' => 'Rani']))->assertSessionHasNoErrors();
    $this->post(route('office.sales.store'), $purchase(['customer' => 'rani']))->assertSessionHasNoErrors();

    $this->actingAs($cashier);
    $this->getJson($lookup('N'))->assertUnprocessable()->assertJsonValidationErrors('search');
    $this->getJson($lookup('%_'))->assertOk()->assertExactJson([]);
    $this->getJson($lookup('RANI'))->assertOk()->assertJsonCount(1)
        ->assertJsonPath('0.name', 'Rani')->assertJsonPath('0.phone', null);

    foreach (['nina', '0812-3456', '+62 812 3456'] as $search) {
        $this->getJson($lookup($search))->assertOk()->assertExactJson([
            ['id' => $contact->id, 'name' => 'Nina', 'phone' => '6281234567890'],
        ]);
    }

    $this->post(route('office.sales.store'), $purchase(['customer' => 'Nina Putri', 'phone' => '6281234567890']))->assertSessionHasNoErrors();
    $this->getJson($lookup('Nina'))->assertOk()->assertJsonCount(1);
});

test('authorized users can preview an unsaved receipt draft in HTML and WhatsApp text', function (): void {
    $url = route('office.shop-profile.preview');
    $draft = [
        'name' => '<Butik & Co>',
        'address' => "Jalan Mawar\nLantai 2",
        'phone' => '08123456789',
        'template' => '<h2>{{nama_perusahaan}}</h2><p>{{alamat_perusahaan}}<br>{{telepon_perusahaan}}</p><p>{{daftar_barang}}</p><p>{{total}} / {{kembalian}}</p>',
    ];

    $this->postJson($url, $draft)->assertUnauthorized();
    $this->actingAs(User::factory()->create()->givePermissionTo('sales.create'))->postJson($url, $draft)->assertForbidden();
    $this->actingAs(User::factory()->create()->assignRole('admin'));
    $response = $this->postJson($url, $draft)->assertOk()->assertHeader('Cache-Control', 'no-store, private');

    expect($response->json('receipt_html'))->toContain('<h2>&lt;Butik &amp; Co&gt;</h2>', 'Jalan Mawar<br>Lantai 2', 'Blus Linen', 'Rp160.000 / Rp40.000')
        ->and($response->json('receipt_text'))->toContain('<Butik & Co>', "Jalan Mawar\nLantai 2", '08123456789', 'Hijab Voal');

    $this->postJson($url, [...$draft, 'template' => '<p onclick="alert(1)">Preview</p>'])
        ->assertUnprocessable()->assertJsonValidationErrors('template');
    $this->postJson($url, [...$draft, 'template' => '<p>{{unknown}}</p>'])
        ->assertUnprocessable()->assertJsonValidationErrors('template');

    $this->assertDatabaseCount('shop_settings', 0);
    $this->assertDatabaseCount('sales', 0);
});

test('receipt templates reject HTML attributes and unknown variables', function (): void {
    $admin = User::factory()->create()->assignRole('super-admin');
    $this->actingAs($admin)->patch(route('office.shop-profile.update'), ['name' => 'Butik', 'template' => '<p style="color:red">{{total}}</p>'])
        ->assertSessionHasErrors('template');
    $this->patch(route('office.shop-profile.update'), ['name' => 'Butik', 'template' => '<p>{{unknown}}</p>'])
        ->assertSessionHasErrors('template');
    $this->assertDatabaseCount('shop_settings', 0);
});

test('print and WhatsApp previews validate only the selected draft', function (): void {
    $this->actingAs(User::factory()->create()->assignRole('admin'));
    $url = route('office.shop-profile.preview');

    $this->postJson($url, [
        'name' => 'Butik',
        'channel' => 'print',
        'template' => '<h2>{{nama_perusahaan}}</h2>',
        'whatsapp_template' => '{{invalid}}',
    ])->assertOk()->assertJsonPath('receipt_html', '<h2>Butik</h2>');

    $this->postJson($url, [
        'name' => 'Butik',
        'channel' => 'whatsapp',
        'template' => '<script>Invalid</script>',
        'whatsapp_template' => "Halo {{pelanggan}}\n\n*Total:* {{total}}",
    ])->assertOk()->assertExactJson([
        'receipt_html' => '',
        'receipt_text' => "Halo Pelanggan Contoh\n\n*Total:* Rp160.000",
    ]);

    $this->postJson($url, [
        'name' => 'Butik', 'channel' => 'whatsapp', 'whatsapp_template' => '{{invalid}}',
    ])->assertUnprocessable()->assertJsonValidationErrors('whatsapp_template');
    $this->assertDatabaseCount('shop_settings', 0);
});

test('separate templates preserve legacy settings and snapshot distinct outputs at checkout', function (): void {
    $this->actingAs(User::factory()->create()->assignRole('admin'));
    $edit = route('office.shop-profile.edit');
    $update = route('office.shop-profile.update');
    $this->patch($update, ['name' => 'Butik', 'template' => '<p>{{nama_perusahaan}} &amp; Co</p>'])
        ->assertSessionHasNoErrors();
    $this->get($edit)->assertInertia(fn (Assert $page) => $page
        ->where('shop.template', '<p>{{nama_perusahaan}} &amp; Co</p>')
        ->where('shop.whatsapp_template', '{{nama_perusahaan}} & Co'));

    $settings = [
        'name' => 'Butik',
        'template' => '<p>Nota cetak {{nomor_nota}}</p>',
        'whatsapp_template' => "Halo {{pelanggan}}\n*Total:* {{total}}",
    ];
    $this->patch($update, $settings)->assertSessionHasNoErrors();
    $this->patch($update, [...$settings, 'whatsapp_template' => '{{invalid}}'])
        ->assertSessionHasErrors('whatsapp_template');
    $this->get($edit)->assertInertia(fn (Assert $page) => $page
        ->where('shop.template', $settings['template'])->where('shop.whatsapp_template', $settings['whatsapp_template']));

    $product = ProductVariant::query()->create(['sku' => 'WA-M', 'name' => 'Blus', 'size' => 'M', 'price' => 60000, 'stock' => 1]);
    $this->post(route('office.sales.store'), [
        'checkout_key' => (string) Str::uuid(),
        'customer' => 'Nina',
        'phone' => '081234567890',
        'payment_method' => 'qris',
        'items' => [['id' => $product->id, 'quantity' => 1, 'price' => 60000]],
    ])->assertSessionHasNoErrors();

    $sale = Sale::query()->sole();
    expect($sale->receipt_html)->toContain('Nota cetak')->not->toContain('Halo');
    expect($sale->receipt_text)->toBe("Halo Nina\n*Total:* Rp60.000");
    $this->get(route('office.sales.show', $sale))->assertInertia(fn (Assert $page) => $page
        ->where('whatsapp', 'https://wa.me/6281234567890?text='.rawurlencode($sale->receipt_text)));

    $this->patch($update, [...$settings, 'whatsapp_template' => 'Pesan lain'])->assertSessionHasNoErrors();
    expect($sale->refresh()->receipt_text)->toBe("Halo Nina\n*Total:* Rp60.000");
});

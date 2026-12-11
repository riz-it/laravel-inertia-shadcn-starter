<?php

use App\Models\Customer;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Creates the customer directory and imports contacts from completed sales. */
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table): void {
            $table->id();
            $table->string('identity', 255)->unique();
            $table->string('name', 120)->nullable();
            $table->string('phone', 15)->nullable();
            $table->text('address')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        $now = now();
        DB::table('sales')->whereNull('voided_at')->where(function (Builder $query): void {
            $query->whereNotNull('customer')->orWhereNotNull('phone');
        })->select(['id', 'customer', 'phone'])->chunkByIdDesc(200, function ($sales) use ($now): void {
            $contacts = [];

            foreach ($sales as $sale) {
                $name = is_string($sale->customer) && trim($sale->customer) !== '' ? trim($sale->customer) : null;
                $phone = is_string($sale->phone) && $sale->phone !== '' ? $sale->phone : null;

                if ($name !== null || $phone !== null) {
                    $identity = Customer::identity($name, $phone);
                    $contacts[$identity] ??= [
                        'identity' => $identity,
                        'name' => $name,
                        'phone' => $phone,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            if ($contacts !== []) {
                DB::table('customers')->insertOrIgnore(array_values($contacts));
            }
        });
    }

    /** Drops the customer directory while preserving historical sale snapshots. */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};

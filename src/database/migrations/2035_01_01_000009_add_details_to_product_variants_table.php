<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Adds optional product details while preserving existing inventory. */
    public function up(): void
    {
        Schema::table('product_variants', function (Blueprint $table): void {
            $table->text('description')->nullable();
            $table->unsignedBigInteger('cost_price')->nullable();
        });
    }

    /** Removes the optional product fields. */
    public function down(): void
    {
        Schema::table('product_variants', function (Blueprint $table): void {
            $table->dropColumn(['description', 'cost_price']);
        });
    }
};

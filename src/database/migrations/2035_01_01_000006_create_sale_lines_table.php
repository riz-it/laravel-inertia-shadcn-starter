<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Creates the sale_lines table. */
    public function up(): void
    {
        Schema::create('sale_lines', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('sale_id')->constrained()->restrictOnDelete();
            $table->foreignId('product_variant_id')->constrained()->restrictOnDelete();
            $table->string('sku', 60);
            $table->string('name', 150);
            $table->string('size', 40);
            $table->string('color', 60);
            $table->unsignedBigInteger('price');
            $table->unsignedInteger('quantity');
        });
    }

    /** Drops the table created by this migration. */
    public function down(): void
    {
        Schema::dropIfExists('sale_lines');
    }
};

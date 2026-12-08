<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Creates the sales table. */
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('cashier_id');
            $table->uuid('checkout_key');
            $table->string('customer', 120)->nullable();
            $table->string('phone', 15)->nullable();
            $table->string('payment_method', 16);
            $table->unsignedBigInteger('total');
            $table->unsignedBigInteger('paid');
            $table->text('receipt_html');
            $table->text('receipt_text');
            $table->timestamp('voided_at')->nullable();
            $table->timestamps();
            $table->unique(['cashier_id', 'checkout_key']);
            $table->index(['created_at', 'voided_at']);
        });
    }

    /** Drops the table created by this migration. */
    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};

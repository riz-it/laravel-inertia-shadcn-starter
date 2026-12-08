<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Creates the shop_settings table. */
    public function up(): void
    {
        Schema::create('shop_settings', function (Blueprint $table): void {
            $table->string('key')->primary();
            $table->text('value');
        });
    }

    /** Drops the table created by this migration. */
    public function down(): void
    {
        Schema::dropIfExists('shop_settings');
    }
};

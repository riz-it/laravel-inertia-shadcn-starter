<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Adds photo storage paths to project-owned SKUs. */
    public function up(): void
    {
        Schema::table('product_variants', function (Blueprint $table): void {
            $table->json('photo_paths')->nullable();
        });
    }

    /** Removes the photo references from SKUs. */
    public function down(): void
    {
        Schema::table('product_variants', function (Blueprint $table): void {
            $table->dropColumn('photo_paths');
        });
    }
};

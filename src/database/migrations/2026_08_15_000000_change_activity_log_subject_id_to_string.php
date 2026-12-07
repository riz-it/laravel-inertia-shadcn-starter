<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('activity_log', function (Blueprint $table): void {
            $table->string('subject_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        $hasNonNumericSubject = DB::table('activity_log')
            ->whereNotNull('subject_id')
            ->whereRaw("subject_id !~ '^[0-9]+$'")
            ->exists();

        if ($hasNonNumericSubject) {
            throw new RuntimeException('Cannot restore activity_log.subject_id to bigint while string subject keys exist.');
        }

        Schema::table('activity_log', function (Blueprint $table): void {
            $table->unsignedBigInteger('subject_id')->nullable()->change();
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Aliran (fighting style) disimpan di slot talent 1.
     * Nilai: iron, crimson, hawk, frost, titan, shadow, atau null.
     * Bloodline memakai kolom senjutsu_type yang sudah ada: dragon, phoenix, kitsune.
     */
    public function up(): void
    {
        if (!Schema::hasColumn('characters', 'fighting_style')) {
            Schema::table('characters', function (Blueprint $table) {
                $table->string('fighting_style', 20)->nullable()->after('senjutsu_type');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('characters', 'fighting_style')) {
            Schema::table('characters', function (Blueprint $table) {
                $table->dropColumn('fighting_style');
            });
        }
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Node skill aktif yang dipilih player untuk tiap pohon (satu node per pohon).
     * active_fs_node: node aktif Fighting Style (contoh: iron_mountain_roar).
     * active_bl_node: node aktif Bloodline (contoh: dragon_roar).
     * Null berarti pakai node pertama di pohon.
     */
    public function up(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            if (!Schema::hasColumn('characters', 'active_fs_node')) {
                $table->string('active_fs_node', 40)->nullable()->after('fighting_style');
            }
            if (!Schema::hasColumn('characters', 'active_bl_node')) {
                $table->string('active_bl_node', 40)->nullable()->after('senjutsu_type');
            }
        });
    }

    public function down(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            if (Schema::hasColumn('characters', 'active_fs_node')) {
                $table->dropColumn('active_fs_node');
            }
            if (Schema::hasColumn('characters', 'active_bl_node')) {
                $table->dropColumn('active_bl_node');
            }
        });
    }
};

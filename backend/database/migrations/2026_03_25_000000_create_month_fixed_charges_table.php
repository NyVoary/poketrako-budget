<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('month_fixed_charges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('month_id')->constrained()->cascadeOnDelete();
            $table->foreignId('fixed_charge_id')->constrained()->cascadeOnDelete();
            $table->foreignId('transaction_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('is_paid')->default(false);
            $table->timestamps();

            $table->unique(['month_id', 'fixed_charge_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('month_fixed_charges');
    }
};

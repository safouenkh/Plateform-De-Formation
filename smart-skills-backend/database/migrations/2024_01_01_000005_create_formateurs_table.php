<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('formateurs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('specialite');
            $table->text('bio')->nullable();
            $table->string('niveau_experience')->default('intermediaire'); // debutant, intermediaire, expert
            $table->json('competences')->nullable();
            $table->decimal('tarif_horaire', 10, 2)->nullable();
            $table->string('cv')->nullable();
            $table->boolean('disponible')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('formateurs');
    }
};

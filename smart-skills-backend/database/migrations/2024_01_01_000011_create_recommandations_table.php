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
        Schema::create('recommandations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->json('reponses_questionnaire');
            $table->json('formations_recommandees');
            $table->integer('score_niveau')->nullable();
            $table->string('niveau_estime')->nullable(); // debutant, intermediaire, avance
            $table->json('domaines_interet')->nullable();
            $table->json('objectifs')->nullable();
            $table->text('analyse')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recommandations');
    }
};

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
        Schema::create('certificats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('formation_id')->constrained('formations')->onDelete('cascade');
            $table->foreignId('inscription_id')->constrained('inscriptions')->onDelete('cascade');
            $table->string('numero_certificat')->unique();
            $table->date('date_emission');
            $table->date('date_expiration')->nullable();
            $table->string('nom_beneficiaire');
            $table->string('prenom_beneficiaire');
            $table->string('type_formation');
            $table->enum('niveau', ['debutant', 'intermediaire', 'avance']);
            $table->integer('duree_formation');
            $table->decimal('note_finale', 5, 2)->nullable();
            $table->string('mention')->nullable(); // Passable, Bien, Très bien, Excellent
            $table->string('fichier_pdf')->nullable();
            $table->text('contenu')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('certificats');
    }
};

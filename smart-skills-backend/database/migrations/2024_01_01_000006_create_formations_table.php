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
        Schema::create('formations', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->text('description');
            $table->string('categorie'); // HTML, CSS, JS, PHP, React, Laravel, etc.
            $table->enum('niveau', ['debutant', 'intermediaire', 'avance'])->default('debutant');
            $table->integer('duree_heures');
            $table->decimal('prix', 10, 2);
            $table->integer('places_max')->default(20);
            $table->integer('places_disponibles')->default(20);
            $table->string('image')->nullable();
            $table->json('prerequis')->nullable();
            $table->json('objectifs')->nullable();
            $table->json('programme')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('formations');
    }
};

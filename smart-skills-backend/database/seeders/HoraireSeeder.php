<?php

namespace Database\Seeders;

use App\Models\Horaire;
use App\Models\Formation;
use App\Models\Formateur;
use App\Models\Salle;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class HoraireSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $formateurs = Formateur::all();
        $salles = Salle::all();
        $formations = Formation::all();

        if ($formateurs->isEmpty() || $salles->isEmpty() || $formations->isEmpty()) {
            return;
        }

        $startDate = Carbon::now()->addWeeks(2)->startOfWeek();

        $horaires = [
            // Formation HTML/CSS
            [
                'formation_id' => 1,
                'formateur_id' => 1,
                'salle_id' => 1,
                'date_debut' => $startDate->copy(),
                'date_fin' => $startDate->copy()->addWeeks(2),
                'heure_debut' => '09:00',
                'heure_fin' => '12:30',
                'jour_semaine' => 'lundi',
                'statut' => 'planifie',
            ],
            // Formation JavaScript
            [
                'formation_id' => 2,
                'formateur_id' => 1,
                'salle_id' => 2,
                'date_debut' => $startDate->copy()->addWeeks(3),
                'date_fin' => $startDate->copy()->addWeeks(6),
                'heure_debut' => '14:00',
                'heure_fin' => '17:30',
                'jour_semaine' => 'mardi',
                'statut' => 'planifie',
            ],
            // Formation React
            [
                'formation_id' => 3,
                'formateur_id' => 1,
                'salle_id' => 1,
                'date_debut' => $startDate->copy()->addWeeks(4),
                'date_fin' => $startDate->copy()->addWeeks(8),
                'heure_debut' => '09:00',
                'heure_fin' => '12:30',
                'jour_semaine' => 'mercredi',
                'statut' => 'planifie',
            ],
            // Formation PHP
            [
                'formation_id' => 4,
                'formateur_id' => 2,
                'salle_id' => 3,
                'date_debut' => $startDate->copy(),
                'date_fin' => $startDate->copy()->addWeeks(3),
                'heure_debut' => '09:00',
                'heure_fin' => '12:30',
                'jour_semaine' => 'jeudi',
                'statut' => 'planifie',
            ],
            // Formation Laravel
            [
                'formation_id' => 5,
                'formateur_id' => 2,
                'salle_id' => 2,
                'date_debut' => $startDate->copy()->addWeeks(2),
                'date_fin' => $startDate->copy()->addWeeks(7),
                'heure_debut' => '14:00',
                'heure_fin' => '17:30',
                'jour_semaine' => 'vendredi',
                'statut' => 'planifie',
            ],
            // Formation MySQL
            [
                'formation_id' => 6,
                'formateur_id' => 2,
                'salle_id' => 4,
                'date_debut' => $startDate->copy()->addWeeks(1),
                'date_fin' => $startDate->copy()->addWeeks(3),
                'heure_debut' => '09:00',
                'heure_fin' => '12:30',
                'jour_semaine' => 'samedi',
                'statut' => 'planifie',
            ],
            // Formation Full Stack
            [
                'formation_id' => 7,
                'formateur_id' => 3,
                'salle_id' => 1,
                'date_debut' => $startDate->copy()->addWeeks(5),
                'date_fin' => $startDate->copy()->addWeeks(12),
                'heure_debut' => '09:00',
                'heure_fin' => '17:00',
                'jour_semaine' => 'lundi',
                'statut' => 'planifie',
            ],
            // Formation Node.js
            [
                'formation_id' => 8,
                'formateur_id' => 3,
                'salle_id' => 2,
                'date_debut' => $startDate->copy()->addWeeks(3),
                'date_fin' => $startDate->copy()->addWeeks(7),
                'heure_debut' => '14:00',
                'heure_fin' => '17:30',
                'jour_semaine' => 'mercredi',
                'statut' => 'planifie',
            ],
        ];

        foreach ($horaires as $horaire) {
            if (Formation::find($horaire['formation_id']) && 
                Formateur::find($horaire['formateur_id']) && 
                Salle::find($horaire['salle_id'])) {
                Horaire::create($horaire);
            }
        }
    }
}

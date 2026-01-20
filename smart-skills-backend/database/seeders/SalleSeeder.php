<?php

namespace Database\Seeders;

use App\Models\Salle;
use Illuminate\Database\Seeder;

class SalleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $salles = [
            [
                'nom' => 'Salle Ada Lovelace',
                'localisation' => 'Bâtiment A - Étage 1',
                'capacite' => 20,
                'equipements' => 'Vidéoprojecteur, Tableau blanc, Climatisation, 20 postes informatiques',
                'is_active' => true,
            ],
            [
                'nom' => 'Salle Alan Turing',
                'localisation' => 'Bâtiment A - Étage 2',
                'capacite' => 15,
                'equipements' => 'Vidéoprojecteur, Tableau interactif, Climatisation, 15 postes informatiques',
                'is_active' => true,
            ],
            [
                'nom' => 'Salle Grace Hopper',
                'localisation' => 'Bâtiment B - RDC',
                'capacite' => 30,
                'equipements' => 'Vidéoprojecteur, 2 tableaux blancs, Climatisation, 30 postes informatiques, Micro sans fil',
                'is_active' => true,
            ],
            [
                'nom' => 'Salle Linus Torvalds',
                'localisation' => 'Bâtiment B - Étage 1',
                'capacite' => 12,
                'equipements' => 'Écran TV 65", Tableau blanc, Climatisation, 12 postes informatiques',
                'is_active' => true,
            ],
            [
                'nom' => 'Amphithéâtre Margaret Hamilton',
                'localisation' => 'Bâtiment C',
                'capacite' => 100,
                'equipements' => '2 Vidéoprojecteurs, Système audio, Climatisation, Places assises avec prises électriques',
                'is_active' => true,
            ],
        ];

        foreach ($salles as $salle) {
            Salle::create($salle);
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Formateur;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Admin
        User::create([
            'nom' => 'Admin',
            'prenom' => 'Smart Skills',
            'email' => 'admin@smartskills.com',
            'password' => Hash::make('Admin123!'),
            'role' => 'admin',
            'telephone' => '0600000001',
            'is_active' => true,
        ]);

        // Formateurs
        $formateur1 = User::create([
            'nom' => 'Dupont',
            'prenom' => 'Jean',
            'email' => 'jean.dupont@smartskills.com',
            'password' => Hash::make('Formateur123!'),
            'role' => 'formateur',
            'telephone' => '0600000002',
            'is_active' => true,
        ]);

        Formateur::create([
            'user_id' => $formateur1->id,
            'specialite' => 'Développement Web Frontend',
            'bio' => 'Expert en développement web avec plus de 10 ans d\'expérience. Spécialisé en React, Vue.js et Angular.',
            'niveau_experience' => 'expert',
            'competences' => ['HTML', 'CSS', 'JavaScript', 'React', 'Vue.js', 'TypeScript'],
            'tarif_horaire' => 75.00,
            'disponible' => true,
        ]);

        $formateur2 = User::create([
            'nom' => 'Martin',
            'prenom' => 'Sophie',
            'email' => 'sophie.martin@smartskills.com',
            'password' => Hash::make('Formateur123!'),
            'role' => 'formateur',
            'telephone' => '0600000003',
            'is_active' => true,
        ]);

        Formateur::create([
            'user_id' => $formateur2->id,
            'specialite' => 'Développement Backend PHP/Laravel',
            'bio' => 'Développeuse backend passionnée. Experte Laravel et architecture logicielle.',
            'niveau_experience' => 'expert',
            'competences' => ['PHP', 'Laravel', 'MySQL', 'PostgreSQL', 'API REST', 'Docker'],
            'tarif_horaire' => 80.00,
            'disponible' => true,
        ]);

        $formateur3 = User::create([
            'nom' => 'Bernard',
            'prenom' => 'Pierre',
            'email' => 'pierre.bernard@smartskills.com',
            'password' => Hash::make('Formateur123!'),
            'role' => 'formateur',
            'telephone' => '0600000004',
            'is_active' => true,
        ]);

        Formateur::create([
            'user_id' => $formateur3->id,
            'specialite' => 'Full Stack JavaScript',
            'bio' => 'Développeur Full Stack spécialisé dans l\'écosystème JavaScript/Node.js.',
            'niveau_experience' => 'intermediaire',
            'competences' => ['JavaScript', 'Node.js', 'Express', 'MongoDB', 'React', 'Next.js'],
            'tarif_horaire' => 65.00,
            'disponible' => true,
        ]);

        // Utilisateurs
        User::create([
            'nom' => 'Leroy',
            'prenom' => 'Marie',
            'email' => 'marie.leroy@email.com',
            'password' => Hash::make('User123!'),
            'role' => 'utilisateur',
            'telephone' => '0600000005',
            'is_active' => true,
        ]);

        User::create([
            'nom' => 'Petit',
            'prenom' => 'Thomas',
            'email' => 'thomas.petit@email.com',
            'password' => Hash::make('User123!'),
            'role' => 'utilisateur',
            'telephone' => '0600000006',
            'is_active' => true,
        ]);

        User::create([
            'nom' => 'Robert',
            'prenom' => 'Camille',
            'email' => 'camille.robert@email.com',
            'password' => Hash::make('User123!'),
            'role' => 'utilisateur',
            'telephone' => '0600000007',
            'is_active' => true,
        ]);
    }
}

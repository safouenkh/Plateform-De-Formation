<?php

namespace Database\Seeders;

use App\Models\Formation;
use Illuminate\Database\Seeder;

class FormationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $formations = [
            // Frontend
            [
                'titre' => 'HTML & CSS - Les Fondamentaux',
                'description' => 'Apprenez les bases du développement web avec HTML5 et CSS3. Cette formation couvre la structure des pages web, le styling, le responsive design et les meilleures pratiques.',
                'categorie' => 'HTML/CSS',
                'niveau' => 'debutant',
                'duree_heures' => 35,
                'prix' => 450.00,
                'places_max' => 20,
                'places_disponibles' => 20,
                'prerequis' => ['Aucun prérequis', 'Ordinateur avec navigateur web moderne'],
                'objectifs' => [
                    'Créer des pages web structurées avec HTML5',
                    'Styliser avec CSS3 et Flexbox/Grid',
                    'Rendre les sites responsive',
                    'Comprendre les bonnes pratiques SEO'
                ],
                'programme' => [
                    'Introduction au web',
                    'Balises HTML essentielles',
                    'Formulaires HTML',
                    'Sélecteurs CSS',
                    'Flexbox et Grid',
                    'Responsive Design',
                    'Projet final'
                ],
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'titre' => 'JavaScript - De Zéro à Héros',
                'description' => 'Maîtrisez JavaScript, le langage incontournable du web. Du DOM manipulation aux concepts avancés comme les Promises et async/await.',
                'categorie' => 'JavaScript',
                'niveau' => 'debutant',
                'duree_heures' => 50,
                'prix' => 650.00,
                'places_max' => 15,
                'places_disponibles' => 15,
                'prerequis' => ['Connaissance de base en HTML/CSS'],
                'objectifs' => [
                    'Maîtriser la syntaxe JavaScript',
                    'Manipuler le DOM',
                    'Gérer les événements',
                    'Comprendre la programmation asynchrone'
                ],
                'programme' => [
                    'Variables et types de données',
                    'Fonctions et scope',
                    'Manipulation du DOM',
                    'Événements',
                    'Fetch API',
                    'Promises et async/await',
                    'ES6+ features'
                ],
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'titre' => 'React.js - Développement Frontend Moderne',
                'description' => 'Créez des applications web interactives avec React.js. Hooks, Context API, Redux et intégration avec des APIs REST.',
                'categorie' => 'React',
                'niveau' => 'intermediaire',
                'duree_heures' => 60,
                'prix' => 890.00,
                'places_max' => 15,
                'places_disponibles' => 15,
                'prerequis' => ['Bonne maîtrise de JavaScript ES6+', 'Connaissance de HTML/CSS'],
                'objectifs' => [
                    'Créer des composants React',
                    'Gérer l\'état avec Hooks',
                    'Utiliser Context et Redux',
                    'Intégrer des APIs REST'
                ],
                'programme' => [
                    'Introduction à React',
                    'JSX et composants',
                    'State et Props',
                    'Hooks (useState, useEffect, etc.)',
                    'Context API',
                    'React Router',
                    'Redux Toolkit',
                    'Projet complet'
                ],
                'is_active' => true,
                'is_featured' => true,
            ],
            // Backend
            [
                'titre' => 'PHP - Programmation Backend',
                'description' => 'Apprenez PHP, le langage backend le plus utilisé. Base de données, sessions, sécurité et bonnes pratiques.',
                'categorie' => 'PHP',
                'niveau' => 'debutant',
                'duree_heures' => 45,
                'prix' => 550.00,
                'places_max' => 20,
                'places_disponibles' => 20,
                'prerequis' => ['Connaissance de base en HTML'],
                'objectifs' => [
                    'Comprendre la syntaxe PHP',
                    'Interagir avec MySQL',
                    'Gérer les sessions et cookies',
                    'Sécuriser les applications'
                ],
                'programme' => [
                    'Syntaxe PHP de base',
                    'Fonctions et POO',
                    'MySQL et PDO',
                    'Sessions et cookies',
                    'Sécurité (XSS, SQL Injection)',
                    'MVC pattern',
                    'Projet CRUD'
                ],
                'is_active' => true,
                'is_featured' => false,
            ],
            [
                'titre' => 'Laravel - Framework PHP Professionnel',
                'description' => 'Maîtrisez Laravel, le framework PHP le plus populaire. Architecture MVC, Eloquent ORM, API REST, authentification.',
                'categorie' => 'Laravel',
                'niveau' => 'intermediaire',
                'duree_heures' => 70,
                'prix' => 990.00,
                'places_max' => 15,
                'places_disponibles' => 15,
                'prerequis' => ['Bonne maîtrise de PHP', 'Connaissance de MySQL'],
                'objectifs' => [
                    'Créer des applications avec Laravel',
                    'Maîtriser Eloquent ORM',
                    'Construire des APIs REST',
                    'Implémenter l\'authentification'
                ],
                'programme' => [
                    'Installation et configuration',
                    'Routing et Controllers',
                    'Blade Templates',
                    'Eloquent ORM',
                    'Migrations et Seeders',
                    'Authentification Sanctum',
                    'API Resources',
                    'Tests',
                    'Projet complet'
                ],
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'titre' => 'MySQL - Bases de données relationnelles',
                'description' => 'Maîtrisez MySQL pour la gestion de données. Requêtes SQL, optimisation, procédures stockées et administration.',
                'categorie' => 'SQL',
                'niveau' => 'debutant',
                'duree_heures' => 30,
                'prix' => 390.00,
                'places_max' => 20,
                'places_disponibles' => 20,
                'prerequis' => ['Aucun prérequis technique'],
                'objectifs' => [
                    'Créer et gérer des bases de données',
                    'Écrire des requêtes SQL complexes',
                    'Optimiser les performances',
                    'Comprendre les relations'
                ],
                'programme' => [
                    'Introduction aux BDD',
                    'Création de tables',
                    'SELECT, INSERT, UPDATE, DELETE',
                    'JOIN et sous-requêtes',
                    'Index et optimisation',
                    'Procédures stockées',
                    'Sauvegarde et restauration'
                ],
                'is_active' => true,
                'is_featured' => false,
            ],
            // Avancé
            [
                'titre' => 'Architecture Full Stack React + Laravel',
                'description' => 'Formation avancée pour créer des applications full stack professionnelles avec React et Laravel.',
                'categorie' => 'Full Stack',
                'niveau' => 'avance',
                'duree_heures' => 80,
                'prix' => 1290.00,
                'places_max' => 12,
                'places_disponibles' => 12,
                'prerequis' => ['Maîtrise de React', 'Maîtrise de Laravel', 'Expérience en développement web'],
                'objectifs' => [
                    'Architecturer une application full stack',
                    'Intégrer React avec Laravel',
                    'Déployer en production',
                    'Optimiser les performances'
                ],
                'programme' => [
                    'Architecture moderne',
                    'API REST avancée',
                    'Authentification SPA',
                    'Gestion d\'état avancée',
                    'Tests E2E',
                    'CI/CD',
                    'Déploiement Cloud',
                    'Projet professionnel'
                ],
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'titre' => 'Node.js - Backend JavaScript',
                'description' => 'Développez des backends performants avec Node.js et Express. APIs REST, MongoDB, WebSockets.',
                'categorie' => 'Node.js',
                'niveau' => 'intermediaire',
                'duree_heures' => 55,
                'prix' => 750.00,
                'places_max' => 15,
                'places_disponibles' => 15,
                'prerequis' => ['Bonne maîtrise de JavaScript'],
                'objectifs' => [
                    'Créer des serveurs Node.js',
                    'Construire des APIs avec Express',
                    'Utiliser MongoDB',
                    'Implémenter WebSockets'
                ],
                'programme' => [
                    'Introduction à Node.js',
                    'Modules et NPM',
                    'Express.js',
                    'MongoDB et Mongoose',
                    'Authentification JWT',
                    'WebSockets avec Socket.io',
                    'Tests et déploiement'
                ],
                'is_active' => true,
                'is_featured' => false,
            ],
            [
                'titre' => 'TypeScript - JavaScript Typé',
                'description' => 'Améliorez la qualité de votre code JavaScript avec TypeScript. Types, interfaces, génériques.',
                'categorie' => 'TypeScript',
                'niveau' => 'intermediaire',
                'duree_heures' => 35,
                'prix' => 490.00,
                'places_max' => 15,
                'places_disponibles' => 15,
                'prerequis' => ['Bonne maîtrise de JavaScript'],
                'objectifs' => [
                    'Comprendre le système de types',
                    'Utiliser les interfaces',
                    'Maîtriser les génériques',
                    'Intégrer TypeScript dans les projets'
                ],
                'programme' => [
                    'Introduction à TypeScript',
                    'Types de base',
                    'Interfaces et types',
                    'Classes et héritage',
                    'Génériques',
                    'Modules',
                    'Configuration tsconfig',
                    'Intégration React/Node'
                ],
                'is_active' => true,
                'is_featured' => false,
            ],
            [
                'titre' => 'Git & GitHub - Gestion de versions',
                'description' => 'Maîtrisez Git et GitHub pour le travail collaboratif. Branches, merge, pull requests, CI/CD.',
                'categorie' => 'Git',
                'niveau' => 'debutant',
                'duree_heures' => 14,
                'prix' => 190.00,
                'places_max' => 25,
                'places_disponibles' => 25,
                'prerequis' => ['Aucun'],
                'objectifs' => [
                    'Comprendre le versioning',
                    'Utiliser Git au quotidien',
                    'Collaborer avec GitHub',
                    'Gérer les conflits'
                ],
                'programme' => [
                    'Introduction au versioning',
                    'Commandes Git de base',
                    'Branches et merge',
                    'GitHub et remotes',
                    'Pull requests',
                    'Résolution de conflits',
                    'GitHub Actions'
                ],
                'is_active' => true,
                'is_featured' => false,
            ],
        ];

        foreach ($formations as $formation) {
            Formation::create($formation);
        }
    }
}

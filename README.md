# Smart Skills - Plateforme de Gestion de Formations

Une plateforme web complète et professionnelle pour la gestion de formations, développée avec **React.js** (Frontend) et **Laravel** (Backend).

![Smart Skills](https://img.shields.io/badge/Smart%20Skills-v1.0.0-blue)
![React](https://img.shields.io/badge/React-18.2.0-61dafb)
![Laravel](https://img.shields.io/badge/Laravel-10.x-ff2d20)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Technologies](#-technologies)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Utilisation](#-utilisation)
- [Comptes de test](#-comptes-de-test)
- [Structure du projet](#-structure-du-projet)
- [API Endpoints](#-api-endpoints)

## ✨ Fonctionnalités

### 🔐 Authentification
- Inscription et connexion sécurisées
- Gestion de session avec Laravel Sanctum
- 3 rôles : Admin, Formateur, Utilisateur

### 👤 Espace Utilisateur
- Catalogue de formations avec filtres
- Inscription aux formations
- Suivi des inscriptions et paiements
- Téléchargement de certificats (PDF)
- Questionnaire de recommandation IA
- Gestion du profil

### 👨‍🏫 Espace Formateur
- Tableau de bord avec statistiques
- Gestion des formations assignées
- Suivi des participants
- Génération des certificats
- Mise à jour du statut des participants

### ⚙️ Espace Admin
- Dashboard complet avec graphiques
- CRUD complet des formations
- Gestion des utilisateurs et rôles
- Gestion des salles
- Planification des horaires
- Suivi des inscriptions
- Gestion des paiements

## 🛠 Technologies

### Frontend
- **React 18** - Framework JavaScript
- **Vite** - Build tool rapide
- **Tailwind CSS** - Framework CSS utility-first
- **React Router 6** - Navigation SPA
- **Axios** - Client HTTP
- **React Hook Form** - Gestion des formulaires
- **Chart.js** - Graphiques
- **React Hot Toast** - Notifications
- **React Icons** - Icônes

### Backend
- **Laravel 10** - Framework PHP
- **Laravel Sanctum** - Authentification API
- **MySQL** - Base de données
- **DomPDF** - Génération de PDF
- **Laravel Mail** - Envoi d'emails

## 📋 Prérequis

- **Node.js** >= 18.x
- **npm** >= 9.x ou **yarn**
- **PHP** >= 8.1
- **Composer** >= 2.x
- **MySQL** >= 8.0
- **Git**

## 🚀 Installation

### 1. Cloner le projet

```bash
git clone <repository-url>
cd Projet
```

### 2. Installation du Backend

```bash
cd smart-skills-backend

# Installer les dépendances
composer install

# Copier le fichier d'environnement
cp .env.example .env

# Générer la clé d'application
php artisan key:generate

# Configurer la base de données (voir Configuration)
# Puis exécuter les migrations avec les seeders
php artisan migrate --seed

# Créer le lien de stockage
php artisan storage:link

# Démarrer le serveur
php artisan serve
```

Le backend sera accessible sur `http://localhost:8000`

### 3. Installation du Frontend

```bash
cd smart-skills-frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

Le frontend sera accessible sur `http://localhost:3000`

## ⚙️ Configuration

### Backend (.env)

```env
APP_NAME="Smart Skills"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smart_skills
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:3000
SESSION_DOMAIN=localhost

MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_FROM_ADDRESS="noreply@smartskills.com"
MAIL_FROM_NAME="Smart Skills"
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:8000/api
```

## 🎯 Utilisation

### Démarrage rapide

1. **Démarrer le backend** :
   ```bash
   cd smart-skills-backend
   php artisan serve
   ```

2. **Démarrer le frontend** (nouveau terminal) :
   ```bash
   cd smart-skills-frontend
   npm run dev
   ```

3. Ouvrir `http://localhost:3000` dans votre navigateur

### Build de production

```bash
# Frontend
cd smart-skills-frontend
npm run build

# Les fichiers seront dans le dossier 'dist'
```

## 👥 Comptes de test

Après l'exécution des seeders (`php artisan migrate --seed`), les comptes suivants sont disponibles :

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| **Admin** | admin@smartskills.com | Admin123! |
| **Formateur** | jean.dupont@smartskills.com | Formateur123! |
| **Utilisateur** | marie.leroy@email.com | User123! |

## 📁 Structure du projet

```
Projet/
├── smart-skills-backend/          # API Laravel
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/       # Contrôleurs API
│   │   │   ├── Middleware/        # Middleware
│   │   │   └── Requests/          # Validation des requêtes
│   │   ├── Models/                # Modèles Eloquent
│   │   ├── Services/              # Services métier
│   │   └── Mail/                  # Templates d'emails
│   ├── database/
│   │   ├── migrations/            # Migrations
│   │   └── seeders/               # Seeders
│   ├── resources/views/           # Vues (PDF, emails)
│   └── routes/api.php             # Routes API
│
└── smart-skills-frontend/         # Application React
    ├── src/
    │   ├── components/            # Composants réutilisables
    │   │   ├── ui/                # Composants UI (Alert, Modal, Spinner)
    │   │   └── formations/        # Composants formations
    │   ├── context/               # Contextes React (Auth)
    │   ├── layouts/               # Layouts (Main, Auth, Dashboard)
    │   ├── pages/                 # Pages par rôle
    │   │   ├── admin/             # Pages admin
    │   │   ├── auth/              # Pages authentification
    │   │   ├── formateur/         # Pages formateur
    │   │   ├── public/            # Pages publiques
    │   │   └── user/              # Pages utilisateur
    │   ├── services/              # Services API
    │   ├── App.jsx                # Configuration routes
    │   └── main.jsx               # Point d'entrée
    └── index.html                 # Template HTML
```

## 🔌 API Endpoints

### Authentification
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/register` | Inscription |
| POST | `/api/login` | Connexion |
| POST | `/api/logout` | Déconnexion |
| GET | `/api/me` | Utilisateur courant |

### Formations
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/formations` | Liste des formations |
| GET | `/api/formations/{id}` | Détail d'une formation |
| POST | `/api/formations` | Créer (Admin) |
| PUT | `/api/formations/{id}` | Modifier (Admin) |
| DELETE | `/api/formations/{id}` | Supprimer (Admin) |

### Inscriptions
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/inscriptions` | Mes inscriptions |
| POST | `/api/inscriptions` | S'inscrire |
| PATCH | `/api/inscriptions/{id}/status` | Changer statut |

### Paiements
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/paiements` | Tous les paiements |
| POST | `/api/paiements` | Créer un paiement |
| PATCH | `/api/paiements/{id}/status` | Changer statut |

### Certificats
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/certificats` | Mes certificats |
| GET | `/api/certificats/{id}/download` | Télécharger PDF |
| POST | `/api/certificats` | Générer (Formateur/Admin) |

### Salles
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/salles` | Liste des salles |
| POST | `/api/salles` | Créer (Admin) |
| PUT | `/api/salles/{id}` | Modifier (Admin) |
| DELETE | `/api/salles/{id}` | Supprimer (Admin) |

### Horaires
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/horaires` | Liste des horaires |
| POST | `/api/horaires` | Créer (Admin) |
| PUT | `/api/horaires/{id}` | Modifier (Admin) |
| DELETE | `/api/horaires/{id}` | Supprimer (Admin) |

### Utilisateurs (Admin)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/users` | Liste des utilisateurs |
| POST | `/api/users` | Créer |
| PUT | `/api/users/{id}` | Modifier |
| DELETE | `/api/users/{id}` | Supprimer |

### Recommandations
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/recommandations/questionnaire` | Soumettre questionnaire |
| GET | `/api/recommandations` | Mes recommandations |

### Dashboard
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/dashboard/admin` | Stats admin |
| GET | `/api/dashboard/formateur` | Stats formateur |
| GET | `/api/dashboard/user` | Stats utilisateur |

## 🎨 Thème et design

Le projet utilise un système de couleurs personnalisé défini dans `tailwind.config.js` :

- **Primary** : Bleu (#3B82F6) - Actions principales
- **Secondary** : Gris (#6B7280) - Textes et éléments secondaires
- **Success** : Vert - Confirmations
- **Warning** : Jaune - Avertissements
- **Danger** : Rouge - Erreurs et suppressions

## 📝 Licence

Ce projet est sous licence MIT.

---

**Smart Skills** - Développé avec ❤️ pour la gestion professionnelle des formations.

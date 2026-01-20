# Smart Skills - Backend (Laravel)

API Backend pour la plateforme Smart Skills.

## Installation rapide

```bash
# Installer les dépendances
composer install

# Configurer l'environnement
cp .env.example .env
php artisan key:generate

# Configurer la base de données dans .env puis:
php artisan migrate --seed

# Démarrer le serveur
php artisan serve
```

Le serveur sera accessible sur `http://localhost:8000`

## Commandes utiles

```bash
# Rafraîchir la base de données
php artisan migrate:fresh --seed

# Vider les caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear

# Voir les routes
php artisan route:list
```

## Structure

- `app/Http/Controllers/` - Contrôleurs API
- `app/Models/` - Modèles Eloquent
- `app/Services/` - Services métier
- `database/migrations/` - Migrations
- `database/seeders/` - Seeders
- `routes/api.php` - Routes API

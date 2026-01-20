# Smart Skills - Frontend (React)

Application Frontend React pour la plateforme Smart Skills.

## Installation rapide

```bash
# Installer les dépendances
npm install

# Démarrer en développement
npm run dev

# Build de production
npm run build

# Prévisualiser le build
npm run preview
```

L'application sera accessible sur `http://localhost:3000`

## Scripts disponibles

- `npm run dev` - Démarre le serveur de développement
- `npm run build` - Build de production
- `npm run preview` - Prévisualise le build
- `npm run lint` - Vérifie le code avec ESLint

## Structure

```
src/
├── components/        # Composants réutilisables
│   ├── ui/           # Alert, Modal, Spinner
│   └── formations/   # FormationCard
├── context/          # AuthContext
├── layouts/          # Main, Auth, Dashboard
├── pages/            # Pages par rôle
│   ├── admin/        # Dashboard, Formations, Users, etc.
│   ├── auth/         # Login, Register
│   ├── formateur/    # Dashboard, Formations, Participants
│   ├── public/       # Home, Formations, FormationDetail
│   └── user/         # Dashboard, Inscriptions, Certificats, etc.
├── services/         # API service (axios)
├── App.jsx           # Routes et config
└── main.jsx          # Point d'entrée
```

## Configuration

Créer un fichier `.env` à la racine :

```env
VITE_API_URL=http://localhost:8000/api
```

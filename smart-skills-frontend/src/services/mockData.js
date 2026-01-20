// Données mockées complètes pour Smart Skills

// Utilisateurs
export const users = [
  {
    id: 1,
    nom: 'Admin',
    prenom: 'Super',
    email: 'admin@smartskills.com',
    role: 'admin',
    telephone: '0600000001',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    nom: 'Dupont',
    prenom: 'Jean',
    email: 'formateur@smartskills.com',
    role: 'formateur',
    telephone: '0600000002',
    is_active: true,
    created_at: '2024-01-15T00:00:00Z'
  },
  {
    id: 3,
    nom: 'Martin',
    prenom: 'Sophie',
    email: 'formateur2@smartskills.com',
    role: 'formateur',
    telephone: '0600000005',
    is_active: true,
    created_at: '2024-02-01T00:00:00Z'
  },
  {
    id: 4,
    nom: 'Leroy',
    prenom: 'Marie',
    email: 'user@smartskills.com',
    role: 'utilisateur',
    telephone: '0600000003',
    is_active: true,
    created_at: '2024-02-01T00:00:00Z'
  },
  {
    id: 5,
    nom: 'Bernard',
    prenom: 'Pierre',
    email: 'pierre@email.com',
    role: 'utilisateur',
    telephone: '0600000004',
    is_active: true,
    created_at: '2024-03-01T00:00:00Z'
  }
];

// Formateurs avec leurs spécialités
export const formateurs = [
  {
    id: 1,
    user_id: 2,
    specialite: 'JavaScript, React, Node.js',
    bio: 'Expert en développement web avec 10 ans d\'expérience. Passionné par les nouvelles technologies.',
    user: users.find(u => u.id === 2)
  },
  {
    id: 2,
    user_id: 3,
    specialite: 'PHP, Laravel, MySQL',
    bio: 'Développeuse full-stack spécialisée en PHP et frameworks modernes.',
    user: users.find(u => u.id === 3)
  }
];

// Salles de formation
export const salles = [
  {
    id: 1,
    nom: 'Salle Innovation',
    capacite: 20,
    equipements: ['Vidéoprojecteur', 'Tableau blanc', 'Wi-Fi', 'Climatisation'],
    adresse: '15 Rue de la Formation, 75001 Paris',
    description: 'Salle moderne équipée pour les formations techniques',
    is_active: true
  },
  {
    id: 2,
    nom: 'Salle Créativité',
    capacite: 15,
    equipements: ['Vidéoprojecteur', 'Écran interactif', 'Wi-Fi'],
    adresse: '15 Rue de la Formation, 75001 Paris',
    description: 'Salle idéale pour les ateliers pratiques',
    is_active: true
  },
  {
    id: 3,
    nom: 'Salle Excellence',
    capacite: 30,
    equipements: ['Vidéoprojecteur', 'Sonorisation', 'Wi-Fi', 'Climatisation', 'Webcam HD'],
    adresse: '20 Avenue du Digital, 75008 Paris',
    description: 'Grande salle pour les formations en groupe',
    is_active: true
  }
];

// Formations
export const formations = [
  {
    id: 1,
    titre: 'React.js - De Zéro à Expert',
    description: 'Apprenez React.js de manière progressive. Cette formation complète vous permettra de maîtriser les concepts fondamentaux et avancés de React, incluant les Hooks, le Context API, Redux, et les bonnes pratiques de développement.',
    categorie: 'React',
    niveau: 'debutant',
    duree_heures: 40,
    prix: 599,
    places_max: 15,
    places_disponibles: 8,
    prerequis: ['Connaissance de HTML/CSS', 'Bases de JavaScript', 'Notions de programmation'],
    objectifs: ['Maîtriser les composants React', 'Gérer l\'état avec Hooks', 'Utiliser le Context API', 'Intégrer Redux', 'Créer des applications complètes'],
    programme: ['Introduction à React', 'JSX et composants', 'Props et State', 'Hooks (useState, useEffect, useContext)', 'Routing avec React Router', 'Gestion d\'état avancée', 'Tests et déploiement'],
    is_active: true,
    is_featured: true,
    image: '/images/react.jpg',
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    titre: 'JavaScript Moderne ES6+',
    description: 'Maîtrisez JavaScript moderne avec ES6+. Découvrez les nouvelles fonctionnalités, les patterns modernes et les meilleures pratiques pour écrire du code propre et performant.',
    categorie: 'JavaScript',
    niveau: 'intermediaire',
    duree_heures: 35,
    prix: 499,
    places_max: 20,
    places_disponibles: 12,
    prerequis: ['Bases de JavaScript', 'Connaissance de HTML/CSS'],
    objectifs: ['Maîtriser ES6+', 'Comprendre les Promises et async/await', 'Utiliser les modules', 'Écrire du code moderne'],
    programme: ['Let, const et arrow functions', 'Destructuring et spread operator', 'Classes et modules', 'Promises et async/await', 'Fetch API', 'Bonnes pratiques'],
    is_active: true,
    is_featured: true,
    image: '/images/javascript.jpg',
    created_at: '2024-01-15T00:00:00Z'
  },
  {
    id: 3,
    titre: 'Laravel - Framework PHP Professionnel',
    description: 'Développez des applications web robustes avec Laravel. Cette formation couvre tous les aspects du framework : routing, Eloquent ORM, authentification, API REST, et déploiement.',
    categorie: 'Laravel',
    niveau: 'intermediaire',
    duree_heures: 45,
    prix: 699,
    places_max: 15,
    places_disponibles: 5,
    prerequis: ['Bonnes bases en PHP', 'Connaissance de SQL', 'Notions de MVC'],
    objectifs: ['Créer des applications Laravel', 'Maîtriser Eloquent ORM', 'Développer des API REST', 'Implémenter l\'authentification'],
    programme: ['Installation et configuration', 'Routing et controllers', 'Eloquent ORM', 'Migrations et seeders', 'Authentification', 'API REST avec Sanctum', 'Tests et déploiement'],
    is_active: true,
    is_featured: true,
    image: '/images/laravel.jpg',
    created_at: '2024-02-01T00:00:00Z'
  },
  {
    id: 4,
    titre: 'Node.js et Express',
    description: 'Créez des serveurs performants avec Node.js et Express. Apprenez à développer des API REST, gérer les bases de données, et déployer vos applications.',
    categorie: 'Node.js',
    niveau: 'intermediaire',
    duree_heures: 35,
    prix: 549,
    places_max: 18,
    places_disponibles: 10,
    prerequis: ['JavaScript ES6+', 'Notions de HTTP'],
    objectifs: ['Créer des serveurs Node.js', 'Développer des API REST', 'Connecter des bases de données', 'Sécuriser les applications'],
    programme: ['Introduction à Node.js', 'NPM et modules', 'Express.js', 'Middleware', 'MongoDB et Mongoose', 'Authentification JWT', 'Déploiement'],
    is_active: true,
    is_featured: false,
    image: '/images/nodejs.jpg',
    created_at: '2024-02-15T00:00:00Z'
  },
  {
    id: 5,
    titre: 'HTML5 & CSS3 - Les Fondamentaux',
    description: 'Maîtrisez les bases du développement web avec HTML5 et CSS3. Apprenez à créer des sites web modernes, responsives et accessibles.',
    categorie: 'HTML/CSS',
    niveau: 'debutant',
    duree_heures: 25,
    prix: 299,
    places_max: 25,
    places_disponibles: 18,
    prerequis: ['Aucun prérequis'],
    objectifs: ['Créer des pages HTML5', 'Styliser avec CSS3', 'Créer des layouts responsives', 'Comprendre Flexbox et Grid'],
    programme: ['Structure HTML5', 'Balises sémantiques', 'CSS3 et sélecteurs', 'Flexbox', 'CSS Grid', 'Media queries', 'Animations CSS'],
    is_active: true,
    is_featured: false,
    image: '/images/html-css.jpg',
    created_at: '2024-03-01T00:00:00Z'
  },
  {
    id: 6,
    titre: 'TypeScript Avancé',
    description: 'Passez au niveau supérieur avec TypeScript. Découvrez les types avancés, les génériques, et les patterns pour des applications robustes.',
    categorie: 'TypeScript',
    niveau: 'avance',
    duree_heures: 30,
    prix: 549,
    places_max: 12,
    places_disponibles: 7,
    prerequis: ['JavaScript ES6+', 'Notions de typage'],
    objectifs: ['Maîtriser TypeScript', 'Utiliser les types avancés', 'Créer des génériques', 'Intégrer avec React'],
    programme: ['Types de base', 'Interfaces et types', 'Génériques', 'Types conditionnels', 'Decorators', 'TypeScript avec React'],
    is_active: true,
    is_featured: false,
    image: '/images/typescript.jpg',
    created_at: '2024-03-15T00:00:00Z'
  },
  {
    id: 7,
    titre: 'Vue.js 3 - Composition API',
    description: 'Découvrez Vue.js 3 et sa nouvelle Composition API. Créez des applications réactives et performantes avec le framework progressif.',
    categorie: 'Vue.js',
    niveau: 'intermediaire',
    duree_heures: 35,
    prix: 549,
    places_max: 15,
    places_disponibles: 9,
    prerequis: ['JavaScript ES6+', 'Notions de HTML/CSS'],
    objectifs: ['Maîtriser Vue.js 3', 'Utiliser la Composition API', 'Gérer l\'état avec Pinia', 'Créer des applications SPA'],
    programme: ['Introduction à Vue.js', 'Composition API', 'Réactivité', 'Composants', 'Vue Router', 'Pinia', 'Tests'],
    is_active: true,
    is_featured: false,
    image: '/images/vuejs.jpg',
    created_at: '2024-04-01T00:00:00Z'
  },
  {
    id: 8,
    titre: 'SQL et Base de données',
    description: 'Maîtrisez SQL et la gestion des bases de données relationnelles. Apprenez à concevoir, interroger et optimiser vos bases de données.',
    categorie: 'SQL',
    niveau: 'debutant',
    duree_heures: 30,
    prix: 399,
    places_max: 20,
    places_disponibles: 14,
    prerequis: ['Aucun prérequis'],
    objectifs: ['Comprendre les bases de données', 'Maîtriser SQL', 'Concevoir des schémas', 'Optimiser les requêtes'],
    programme: ['Introduction aux BDD', 'SELECT et filtres', 'JOIN et relations', 'INSERT, UPDATE, DELETE', 'Création de tables', 'Index et optimisation'],
    is_active: true,
    is_featured: false,
    image: '/images/sql.jpg',
    created_at: '2024-04-15T00:00:00Z'
  }
];

// Horaires des formations
export const horaires = [
  {
    id: 1,
    formation_id: 1,
    salle_id: 1,
    formateur_id: 1,
    date: '2026-02-01',
    heure_debut: '09:00:00',
    heure_fin: '17:00:00',
    formation: formations.find(f => f.id === 1),
    salle: salles.find(s => s.id === 1),
    formateur: formateurs.find(f => f.id === 1)
  },
  {
    id: 2,
    formation_id: 1,
    salle_id: 1,
    formateur_id: 1,
    date: '2026-02-08',
    heure_debut: '09:00:00',
    heure_fin: '17:00:00',
    formation: formations.find(f => f.id === 1),
    salle: salles.find(s => s.id === 1),
    formateur: formateurs.find(f => f.id === 1)
  },
  {
    id: 3,
    formation_id: 2,
    salle_id: 2,
    formateur_id: 1,
    date: '2026-02-15',
    heure_debut: '09:00:00',
    heure_fin: '17:00:00',
    formation: formations.find(f => f.id === 2),
    salle: salles.find(s => s.id === 2),
    formateur: formateurs.find(f => f.id === 1)
  },
  {
    id: 4,
    formation_id: 3,
    salle_id: 3,
    formateur_id: 2,
    date: '2026-02-20',
    heure_debut: '09:00:00',
    heure_fin: '17:00:00',
    formation: formations.find(f => f.id === 3),
    salle: salles.find(s => s.id === 3),
    formateur: formateurs.find(f => f.id === 2)
  },
  {
    id: 5,
    formation_id: 4,
    salle_id: 1,
    formateur_id: 1,
    date: '2026-03-01',
    heure_debut: '09:00:00',
    heure_fin: '17:00:00',
    formation: formations.find(f => f.id === 4),
    salle: salles.find(s => s.id === 1),
    formateur: formateurs.find(f => f.id === 1)
  }
];

// Inscriptions
export const inscriptions = [
  {
    id: 1,
    user_id: 4,
    formation_id: 1,
    date_inscription: '2026-01-10T10:00:00Z',
    status: 'confirmee',
    user: users.find(u => u.id === 4),
    formation: formations.find(f => f.id === 1),
    paiement: { id: 1, status: 'complete', montant: 599 }
  },
  {
    id: 2,
    user_id: 4,
    formation_id: 2,
    date_inscription: '2026-01-12T14:00:00Z',
    status: 'en_attente',
    user: users.find(u => u.id === 4),
    formation: formations.find(f => f.id === 2),
    paiement: { id: 2, status: 'en_attente', montant: 499 }
  },
  {
    id: 3,
    user_id: 5,
    formation_id: 1,
    date_inscription: '2026-01-15T09:00:00Z',
    status: 'confirmee',
    user: users.find(u => u.id === 5),
    formation: formations.find(f => f.id === 1),
    paiement: { id: 3, status: 'complete', montant: 599 }
  },
  {
    id: 4,
    user_id: 5,
    formation_id: 3,
    date_inscription: '2026-01-18T11:00:00Z',
    status: 'terminee',
    user: users.find(u => u.id === 5),
    formation: formations.find(f => f.id === 3),
    paiement: { id: 4, status: 'complete', montant: 699 }
  }
];

// Paiements
export const paiements = [
  {
    id: 1,
    inscription_id: 1,
    montant: 599,
    methode: 'carte',
    status: 'complete',
    reference: 'PAY-2026-0001',
    date_paiement: '2026-01-10T10:05:00Z',
    inscription: inscriptions[0]
  },
  {
    id: 2,
    inscription_id: 2,
    montant: 499,
    methode: 'virement',
    status: 'en_attente',
    reference: 'PAY-2026-0002',
    date_paiement: null,
    inscription: inscriptions[1]
  },
  {
    id: 3,
    inscription_id: 3,
    montant: 599,
    methode: 'carte',
    status: 'complete',
    reference: 'PAY-2026-0003',
    date_paiement: '2026-01-15T09:10:00Z',
    inscription: inscriptions[2]
  },
  {
    id: 4,
    inscription_id: 4,
    montant: 699,
    methode: 'carte',
    status: 'complete',
    reference: 'PAY-2026-0004',
    date_paiement: '2026-01-18T11:05:00Z',
    inscription: inscriptions[3]
  }
];

// Certificats
export const certificats = [
  {
    id: 1,
    user_id: 5,
    formation_id: 3,
    inscription_id: 4,
    numero: 'CERT-2026-0001',
    date_emission: '2026-01-25T00:00:00Z',
    user: users.find(u => u.id === 5),
    formation: formations.find(f => f.id === 3)
  }
];

// Recommandations
export const recommandations = [
  {
    id: 1,
    user_id: 4,
    formation_id: 3,
    score: 95,
    raison: 'Basé sur votre intérêt pour JavaScript et votre niveau intermédiaire, Laravel serait un excellent complément pour devenir full-stack.',
    formation: formations.find(f => f.id === 3)
  },
  {
    id: 2,
    user_id: 4,
    formation_id: 4,
    score: 88,
    raison: 'Node.js vous permettrait d\'utiliser JavaScript côté serveur et de créer des API performantes.',
    formation: formations.find(f => f.id === 4)
  }
];

// Statistiques Admin
export const adminStats = {
  totalUsers: users.length,
  totalFormations: formations.length,
  totalInscriptions: inscriptions.length,
  totalRevenue: paiements.filter(p => p.status === 'complete').reduce((sum, p) => sum + p.montant, 0),
  inscriptionsByMonth: [
    { month: 'Jan', count: 25 },
    { month: 'Fév', count: 32 },
    { month: 'Mar', count: 45 },
    { month: 'Avr', count: 38 },
    { month: 'Mai', count: 52 },
    { month: 'Juin', count: 48 }
  ],
  formationsByCategory: [
    { category: 'JavaScript', count: 35 },
    { category: 'React', count: 28 },
    { category: 'PHP/Laravel', count: 25 },
    { category: 'HTML/CSS', count: 20 },
    { category: 'Autres', count: 15 }
  ],
  recentInscriptions: inscriptions.slice(0, 5)
};

// Statistiques Formateur
export const formateurStats = {
  totalFormations: 4,
  totalParticipants: 45,
  sessionsAVenir: 3,
  certificatsGeneres: 12
};

// Statistiques Utilisateur
export const userStats = {
  inscriptionsActives: 2,
  formationsTerminees: 1,
  certificats: 1,
  prochainCours: horaires[0]
};

export default {
  users,
  formateurs,
  salles,
  formations,
  horaires,
  inscriptions,
  paiements,
  certificats,
  recommandations,
  adminStats,
  formateurStats,
  userStats
};

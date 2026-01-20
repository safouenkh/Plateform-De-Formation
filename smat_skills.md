# 🚀 Développement Full Stack de la plateforme « Smart Skills »

## 🎯 Objectif général
Tu es un **développeur senior full stack expert** en **React JS, Laravel, MySQL**.
Ta mission est de concevoir et implémenter **une application web complète, robuste, sécurisée et professionnelle** de gestion de formations appelée **Smart Skills**, en respectant strictement les exigences fonctionnelles et techniques ci-dessous.

Le projet doit être :
- Fonctionnel à 100 %
- Bien structuré (clean architecture)
- Sans erreurs
- Prêt pour la production
- Facilement maintenable et extensible

---

## 🧱 Stack technique imposée

### Frontend
- React JS (avec hooks)
- React Router
- Axios
- UI moderne et responsive
- Gestion des rôles (Admin / Formateur / Utilisateur)
- Gestion des états et formulaires
- Protection des routes selon le rôle

### Backend
- API REST
- Authentification sécurisée (JWT ou Sanctum)
- Architecture MVC propre
- Validation des données
- Gestion des rôles et permissions
- Génération PDF
- Envoi automatique d’emails

### Base de données
- MySQL
- Gestion via phpMyAdmin
- Migrations + Seeders
- Relations bien définies (OneToMany, ManyToMany)

---

## 👥 Types d’utilisateurs & rôles

### 1️⃣ Administrateur (Entreprise)

Après authentification, l’administrateur peut :

- Gérer son profil
- Accéder à un dashboard avec statistiques globales :
  - Nombre de formations
  - Nombre d’utilisateurs
  - Nombre de formateurs
  - Inscriptions
  - Revenus (paiements)
- CRUD complet des formations
- Gestion complète des utilisateurs et formateurs :
  - Ajout
  - Modification
  - Suppression
  - Consultation des détails
- Affecter :
  - Formateurs aux formations
  - Salles
  - Dates et horaires
- Consulter le chiffre d’affaires des paiements en ligne
- Superviser tout le processus de formation

---

### 2️⃣ Formateur

Le formateur peut :

- Gérer les utilisateurs :
  - Ajouter
  - Modifier
  - Supprimer
  - Lister
- Rechercher des utilisateurs via :
  - Barre de recherche dynamique
  - Filtres avancés (date, salle, formation)
- Consulter les détails complets des utilisateurs
- Générer automatiquement des **certificats PDF**
  - Champs saisis :
    - Nom
    - Prénom
    - Type de formation (HTML, CSS, JS, PHP, React, Laravel, etc.)
    - Niveau (Débutant, Intermédiaire, Avancé)
  - Le contenu du certificat est généré automatiquement
  - Le PDF doit être téléchargeable

---

### 3️⃣ Utilisateur (Apprenant)

L’utilisateur peut :

- Consulter le catalogue des formations disponibles
- Rechercher et filtrer les formations (recherche dynamique)
- Voir l’historique des formations suivies
- S’inscrire à une formation
- Choisir le mode de paiement :
  - En ligne
  - Sur place
- Recevoir automatiquement un **email de confirmation** après inscription

📧 L’email doit contenir :
- Nom de la formation
- Nom du formateur
- Salle
- Date et horaire

➡️ L’envoi de l’email doit être **automatisé côté backend**

---

## 🤖 Système de recommandation intelligente (IA)

- Implémenter un système intelligent qui :
  - Pose des questions à l’utilisateur
  - Analyse ses réponses
  - Recommande des formations adaptées à son niveau et objectifs
- La logique peut être basée sur :
  - Règles
  - Scores
  - Algorithme simple mais cohérent

---

## 🗂️ Base de données – Tables minimales attendues

- users (avec rôles)
- formations
- formateurs
- inscriptions
- paiements
- salles
- certificats
- recommandations
- horaires

➡️ Fournir :
- Migrations
- Relations Eloquent
- Seeders de test

---

## 🔐 Sécurité & bonnes pratiques

- Middleware d’authentification
- Middleware de rôle
- Validation backend & frontend
- Protection des routes
- Gestion propre des erreurs
- Code commenté et lisible

---

## 📁 Structure attendue

### Backend 
- Controllers bien séparés
- Services si nécessaire
- API REST claire
- Routes organisées

### Frontend (React)
- Components réutilisables
- Pages par rôle
- Services API
- Gestion du token
- UX claire

---

## 📦 Livrables attendus

- Code complet Backend + Frontend
- Scripts SQL / migrations
- Exemple de certificats PDF
- Exemple d’email envoyé
- Instructions claires pour lancer le projet en local

---

## ⚠️ Contraintes importantes

- Ne rien oublier
- Ne pas simplifier abusivement
- Tout doit fonctionner ensemble
- Le projet doit être conforme à un **niveau académique et professionnel**
- Aucune erreur logique ou technique

---

## ✅ Résultat final attendu
Une plateforme **Smart Skills** complète, stable, bien codée, prête à être présentée comme **projet de fin d’études ou projet professionnel réel**.

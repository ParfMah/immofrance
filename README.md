# ImmoFrance — Frontend

> Plateforme immobilière professionnelle de location d'appartements et colocations en France.

## Présentation

ImmoFrance est une application web multipages en HTML5 / CSS3 / JavaScript Vanilla ES6+, sans framework JavaScript. Elle couvre l'intégralité du parcours locataire : recherche, visite virtuelle, réservation, dossier, contrat électronique et paiement sécurisé.

---

## Structure des dossiers

```
frontend/
├── index.html                  ← Page d'accueil (hero, recherche, annonces à la une)
├── logements.html              ← Catalogue des logements avec filtres avancés
├── colocations.html            ← Catalogue des colocations
├── logement-detail.html        ← Fiche détaillée d'un logement
├── colocation-detail.html      ← Fiche colocation + chambres individuelles
├── visite-virtuelle.html       ← Page dédiée aux visites virtuelles 360°
├── reserver.html               ← Processus de réservation (4 étapes)
├── louer.html                  ← Location directe (5 étapes)
├── inscription.html            ← Création de compte locataire
├── connexion.html              ← Authentification
├── faq.html                    ← Questions fréquentes (accordion)
├── contact.html                ← Formulaire de contact
├── a-propos.html               ← Présentation de l'agence
├── mentions-legales.html       ← Mentions légales
├── politique-confidentialite.html ← RGPD & Cookies
├── conditions-generales.html   ← CGU
│
├── locataire/                  ← Espace locataire (protégé JWT)
│   ├── dashboard.html          ← Tableau de bord locataire
│   ├── profil.html             ← Gestion du profil
│   ├── reservations.html       ← Mes réservations
│   ├── visites.html            ← Mes visites programmées
│   ├── contrats.html           ← Mes contrats de bail
│   ├── dossier.html            ← Mon dossier locataire
│   ├── documents.html          ← Mes documents
│   └── paiements.html          ← Mes paiements
│
├── admin/                      ← Interface d'administration (protégée Admin)
│   ├── dashboard.html          ← Tableau de bord admin (stats, graphiques)
│   ├── logements.html          ← CRUD logements + gestion statuts
│   ├── colocations.html        ← Gestion colocations
│   ├── chambres.html           ← Gestion chambres par colocation
│   ├── utilisateurs.html       ← Gestion des comptes locataires
│   ├── reservations.html       ← Gestion des réservations de visites
│   ├── paiements.html          ← Suivi des paiements (Stripe + virements)
│   ├── contrats.html           ← Gestion des baux et signatures
│   └── dossiers.html           ← Analyse et validation des dossiers
│
├── css/
│   ├── main.css                ← Variables CSS, reset, typographie, layout global
│   ├── components.css          ← Composants réutilisables (cards, badges, modals...)
│   ├── responsive.css          ← Media queries (Mobile First)
│   └── admin.css               ← Styles spécifiques au panneau d'administration
│
├── js/
│   ├── layout.js               ← Header & Footer injectés dynamiquement
│   ├── auth.js                 ← Authentification JWT (login, register, logout, refresh)
│   ├── api.js                  ← Client REST complet (tous les endpoints backend)
│   ├── main.js                 ← Utilitaires, modals, toasts, animations, formatters
│   ├── search.js               ← Moteur de recherche, filtres, pagination, rendering
│   └── admin.js                ← Logique du panel admin (CRUD, graphiques, tables)
│
├── assets/
│   ├── images/                 ← Images statiques du site
│   └── icons/                  ← Favicon et icônes
│
├── sitemap.xml                 ← Sitemap SEO
├── robots.txt                  ← Instructions crawlers
└── README.md                   ← Ce fichier
```

---

## Installation

### Prérequis

- Un navigateur moderne (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
- Un serveur web local (Live Server, http-server, Python, etc.)
- Le backend ImmoFrance en cours d'exécution (voir README Backend)

### Lancement local avec VS Code Live Server

1. Ouvrez le dossier `frontend/` dans VS Code
2. Installez l'extension **Live Server** (Ritwick Dey)
3. Clic droit sur `index.html` → **Open with Live Server**
4. Le site s'ouvre automatiquement sur `http://127.0.0.1:5500`

### Lancement local avec http-server

```bash
# Installation globale (une seule fois)
npm install -g http-server

# Lancement depuis le dossier frontend/
cd frontend
http-server -p 5500 --cors
```

### Lancement local avec Python

```bash
cd frontend
python3 -m http.server 5500
# Ouvrir http://localhost:5500
```

---

## Configuration de l'API

Par défaut, le frontend pointe vers `http://localhost:5000/api`.

Pour modifier l'URL de l'API en développement, ajoutez dans le `<head>` de chaque page **avant** les autres scripts :

```html
<script>
  window.APP_CONFIG = {
    API_URL: 'http://localhost:5000/api'  // URL de votre backend
  };
</script>
```

En production, remplacez par l'URL de votre backend Render :

```javascript
window.APP_CONFIG = {
  API_URL: 'https://votre-backend.onrender.com/api'
};
```

---

## Authentification

Le frontend utilise les **JWT tokens** stockés dans `localStorage` :

| Clé | Contenu |
|-----|---------|
| `immo_token` | Access token JWT |
| `immo_refresh` | Refresh token |
| `immo_user` | Objet utilisateur JSON |

### Routes protégées

- `/locataire/*` → Requiert d'être connecté (rôle `locataire` ou `admin`)
- `/admin/*` → Requiert le rôle `admin`

La protection est gérée automatiquement par `Auth.requireLocataire()` et `Auth.requireAdmin()` dans chaque page.

---

## Pages et fonctionnalités

### Pages publiques

| Page | Description |
|------|-------------|
| `index.html` | Hero animé, barre de recherche rapide, annonces à la une, régions, témoignages |
| `logements.html` | Catalogue avec 8 filtres avancés, tri, pagination, vue grille/liste |
| `colocations.html` | Catalogue colocations avec filtres dédiés |
| `logement-detail.html` | Galerie 5 photos + lightbox, infos complètes, carte, booking card, biens similaires |
| `colocation-detail.html` | Fiche colocation + chambres individuelles avec statuts indépendants |
| `visite-virtuelle.html` | Présentation des visites virtuelles 360° Matterport |
| `reserver.html` | Tunnel 4 étapes : compte → dossier → paiement (Stripe/virement) → créneau |
| `louer.html` | Tunnel 5 étapes : compte → profil → dossier → contrat → paiement |

### Espace locataire

| Page | Fonctionnalité |
|------|----------------|
| `dashboard.html` | Stats, dossier progress, prochaines visites, paiements récents |
| `profil.html` | Modification profil + changement mot de passe |
| `reservations.html` | Liste des réservations avec annulation |
| `visites.html` | Calendrier des visites programmées |
| `contrats.html` | Liste des baux avec téléchargement PDF |
| `dossier.html` | Gestion dossier locataire + upload documents |
| `documents.html` | Gestionnaire de fichiers avec upload drag & drop |
| `paiements.html` | Historique transactions avec reçus |

### Admin panel

| Page | Fonctionnalité |
|------|----------------|
| `dashboard.html` | KPIs temps réel, graphique revenus, activité, dossiers en attente |
| `logements.html` | CRUD logements, galerie jusqu'à 25 photos, gestion statuts |
| `colocations.html` | CRUD colocations, gestion par propriété |
| `chambres.html` | CRUD chambres avec statut indépendant par chambre |
| `utilisateurs.html` | Gestion comptes, activation/suspension |
| `reservations.html` | Validation/annulation des réservations de visites |
| `paiements.html` | Suivi paiements, confirmation virements |
| `contrats.html` | Création et envoi de baux électroniques |
| `dossiers.html` | Analyse dossiers, validation/refus avec motif |

---

## Composants JavaScript

### `Modal`
```javascript
Modal.open('modal-id');   // Ouvre un modal
Modal.close('modal-id');  // Ferme un modal
Modal.closeAll();         // Ferme tous les modals
```

### `Toast`
```javascript
Toast.success('Message de succès');
Toast.error('Message d\'erreur');
Toast.warning('Avertissement');
Toast.info('Information');
```

### `Auth`
```javascript
Auth.login(email, password);     // Connexion
Auth.logout();                   // Déconnexion
Auth.getCurrentUser();           // Utilisateur courant
Auth.isLoggedIn();               // Boolean
Auth.isAdmin();                  // Boolean
Auth.requireAuth();              // Guard route
```

### `API`
```javascript
// Logements
API.Logements.getAll(params);
API.Logements.getById(id);
API.Logements.create(formData);
API.Logements.update(id, formData);
API.Logements.updateStatus(id, status, date);

// Dossiers
API.Dossiers.getMyDossier();
API.Dossiers.uploadDocument(id, formData);
API.Dossiers.updateStatus(id, status, message);

// Paiements
API.Paiements.createPaymentIntent(data);
API.Paiements.confirmVirement(id);
```

### `Search`
```javascript
Search.init();           // Initialise le moteur de recherche
Search.fetchResults();   // Lance une recherche
Search.resetFilters();   // Réinitialise les filtres
```

---

## Design System

### Palette de couleurs

```css
--white:          #FFFFFF    /* Fond principal */
--bg-secondary:   #F8FAFC    /* Fond secondaire */
--text-primary:   #0F172A    /* Texte principal */
--text-secondary: #475569    /* Texte secondaire */
--accent:         #D4AF37    /* Or — couleur signature */
--accent-dark:    #B8960C    /* Or foncé */
--border:         #E5E7EB    /* Bordures */
```

### Typographie

- **Titres** : Montserrat (700, 800, 900)
- **Corps** : Poppins (400, 500, 600)
- **Accent** : Playfair Display (titres serif optionnels)

### Statuts des biens

| Statut | Badge | Couleur |
|--------|-------|---------|
| Disponible | ✅ Disponible | Vert #059669 |
| Bientôt dispo | 🕐 Bientôt | Bleu #0284C7 |
| Réservé | 🔒 Réservé | Orange #D97706 |
| Loué | 🔑 Loué | Rouge #DC2626 |

---

## Déploiement sur Render (Frontend statique)

### Option 1 — Static Site Render

1. Connectez votre dépôt GitHub à Render
2. Créez un **Static Site**
3. Paramètres :
   - **Root Directory** : `frontend`
   - **Build Command** : *(laisser vide — pas de build)*
   - **Publish Directory** : `.`
4. Ajoutez la variable d'environnement via un fichier `js/config.js` :
```javascript
window.APP_CONFIG = {
  API_URL: 'https://votre-backend.onrender.com/api'
};
```

### Option 2 — Servir via le backend Express

Placez le dossier `frontend/` à la racine du backend et ajoutez dans `server.js` :
```javascript
app.use(express.static(path.join(__dirname, 'frontend')));
```

---

## Personnalisation

### Changer le nom de l'agence

Recherchez et remplacez `ImmoFrance` dans tous les fichiers HTML/JS.

### Modifier les couleurs

Éditez les variables CSS dans `css/main.css` — section `:root`.

### Ajouter une page

1. Copiez un fichier HTML existant
2. Modifiez le contenu
3. Ajoutez le lien dans le header (fichier `js/layout.js`)
4. Ajoutez l'URL dans `sitemap.xml`

---

## Maintenance

- **CSS** : Toutes les variables dans `css/main.css` → `:root`
- **Navigation** : Modifier `js/layout.js` (header et footer partagés)
- **API endpoints** : Centraliser dans `js/api.js`
- **Translations** : Tous les textes sont en français, directement dans les HTML

---

## Compatibilité

| Navigateur | Version minimale |
|-----------|-----------------|
| Chrome | 90+ |
| Firefox | 88+ |
| Edge | 90+ |
| Safari | 14+ |
| iOS Safari | 14+ |
| Android Chrome | 90+ |

---

## Sécurité

- Tokens JWT stockés en `localStorage` (HttpOnly cookie recommandé en production)
- Refresh token automatique avant expiration
- Sanitisation HTML via `escapeHtml()` sur toutes les données affichées
- Validation côté client avec `Validate.*` (toujours doublée côté serveur)
- Pages admin et locataire protégées par garde de route

---

*ImmoFrance Frontend v1.0 — Développé avec HTML5 / CSS3 / JavaScript ES6+*

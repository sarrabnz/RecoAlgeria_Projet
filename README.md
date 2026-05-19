# RecSys AI — v5

Plateforme de recommandation IA hybride (SA‑RL‑Rec + GAN‑SeqDiv).

## Nouveautés v5

### 🔐 Authentification (5 correctifs)
- ✅ Vérification email à l'inscription (token 24h, lien par email)
- ✅ "Mot de passe oublié" — email de réinitialisation (token 1h)
- ✅ Révocation du token JWT à la déconnexion (blacklist `revoked_tokens`)
- ✅ Token migré de `localStorage` vers `sessionStorage`
- ✅ `jti` (JWT ID) unique dans chaque token pour invalidation précise

### 🎨 Frontend (5 correctifs majeurs)
- ✅ Icônes Unicode remplacées par **Lucide React** (cohérentes partout)
- ✅ `lucide-react` ajouté dans `package.json`
- ✅ Page d'erreur **404 personnalisée** (`/pages/NotFound.js`)
- ✅ Loader de page animé avec Brain + dots
- ✅ Formulaire mot de passe oublié dans `AuthModal` + indicateur de force du mot de passe

### 🗄️ Base de données (4 correctifs)
- ✅ Schéma SQL **versionné en migrations** (001 → 003)
- ✅ Table `email_verification_tokens` (vérification email)
- ✅ Table `password_reset_tokens` (réinitialisation)
- ✅ Table `revoked_tokens` (blacklist JWT)
- ✅ Table `admin_audit_log` (historique des actions admin)
- ✅ Triggers automatiques `updated_at`
- ✅ Commentaire sur la duplication `endpoint/api_key` (jobs → client_apis)

### 🚀 Page d'accueil entièrement redessinée
- Nouveau Hero avec animation de frappe et stats
- Section "Résultats prouvés" (+34% conversion, +22% panier, etc.)
- Floating cards animés dans le visuel héro
- Section CTA Banner avec orbs décoratifs
- Navbar avec menu mobile + bouton Lucide icons
- Scroll-reveal sur toutes les sections

## Installation

```bash
# Backend
cd backend
cp .env.example .env    # Remplir les variables
npm install
npm run dev

# Frontend
cd frontend
npm install
npm start
```

## Base de données

Exécuter `backend/supabase_schema.sql` dans **Supabase SQL Editor** (dans l'ordre des migrations 001 → 003).

## Variables d'environnement obligatoires

| Variable | Description |
|---|---|
| `JWT_SECRET` | Secret JWT (min. 64 caractères) |
| `SUPABASE_URL` | URL Supabase |
| `SUPABASE_SERVICE_KEY` | Clé service Supabase |
| `GMAIL_USER` | Email Gmail pour envoi |
| `GMAIL_APP_PASSWORD` | App Password Gmail |
| `FRONTEND_URL` | URL du frontend (production) |
| `BACKEND_URL` | URL du backend (pour les liens email) |

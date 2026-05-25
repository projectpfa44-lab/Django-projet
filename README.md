# 🎓 EduFlow — Mini Plateforme E-Learning

Plateforme d'apprentissage en ligne développée avec **Django REST Framework** (backend) et **React + Vite** (frontend).

---

## 📁 Structure du projet

```
elearning/
├── backend/                  # Django REST API
│   ├── config/               # Configuration Django
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── users/                # App utilisateurs & auth
│   │   ├── models.py         # Modèle User custom
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── courses/              # App cours, leçons, quiz
│   │   ├── models.py         # Course, Lesson, Quiz, etc.
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── permissions.py
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/       # Layout avec sidebar
│   │   ├── pages/
│   │   │   ├── auth/         # Login, Register
│   │   │   ├── courses/      # Liste, Détail, Formulaires
│   │   │   ├── dashboard/    # Tableau de bord
│   │   │   └── quiz/         # Quiz interactif
│   │   ├── store/            # Zustand (auth store)
│   │   ├── lib/              # Axios instance (api.js)
│   │   ├── App.jsx           # Routes React Router
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── setup_backend.sh          # Script installation backend
└── setup_frontend.sh         # Script installation frontend
```

---

## 🚀 Installation & Lancement

### Prérequis
- Python 3.10+
- Node.js 18+
- pip

### 1. Backend Django

```bash
# Depuis la racine du projet
chmod +x setup_backend.sh
./setup_backend.sh

# Démarrer le serveur
cd backend
source venv/bin/activate
python manage.py runserver
```

Le backend sera disponible sur **http://localhost:8000**

### 2. Frontend React

```bash
# Dans un nouveau terminal
chmod +x setup_frontend.sh
./setup_frontend.sh

cd frontend
npm run dev
```

Le frontend sera disponible sur **http://localhost:5173**

---

## 👤 Comptes par défaut

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Administrateur | admin@eduflow.ma | admin123 |
| Enseignant | teacher@eduflow.ma | teacher123 |
| Étudiant | student@eduflow.ma | student123 |

Interface admin Django : **http://localhost:8000/admin**

---

## 🏗️ Architecture

### Backend — Django REST Framework

#### Modèles principaux

| Modèle | Description |
|--------|-------------|
| `User` | Utilisateur avec rôles (admin/teacher/student) |
| `Category` | Catégories de cours |
| `Course` | Cours avec thumbnail, niveau, publication |
| `Lesson` | Leçon avec contenu texte, PDF et vidéo |
| `Quiz` | Quiz associé à un cours |
| `Question` | Question QCM |
| `Answer` | Réponse (avec flag `is_correct`) |
| `Enrollment` | Inscription étudiant → cours |
| `LessonProgress` | Suivi de progression par leçon |
| `QuizAttempt` | Tentative de quiz avec score |

#### Endpoints API principaux

```
POST   /api/auth/register/              Inscription
POST   /api/auth/login/                 Connexion (JWT)
POST   /api/auth/login/refresh/         Refresh token
GET    /api/auth/profile/               Profil utilisateur
GET    /api/auth/dashboard/stats/       Statistiques dashboard

GET    /api/categories/                 Liste catégories
GET    /api/courses/                    Liste cours
POST   /api/courses/                    Créer un cours (teacher)
GET    /api/courses/:id/                Détail cours
PATCH  /api/courses/:id/                Modifier cours
DELETE /api/courses/:id/                Supprimer cours

GET    /api/courses/:id/lessons/        Leçons d'un cours
POST   /api/courses/:id/lessons/        Créer une leçon
GET    /api/courses/:id/quizzes/        Quiz d'un cours
POST   /api/courses/:id/quizzes/        Créer un quiz

POST   /api/courses/:id/enroll/         S'inscrire à un cours
DELETE /api/courses/:id/enroll/         Se désinscrire
GET    /api/my-courses/                 Mes formations (étudiant)

POST   /api/lessons/:id/complete/       Marquer leçon terminée
POST   /api/quizzes/:id/attempt/        Soumettre une réponse de quiz
GET    /api/quizzes/:id/attempt/        Voir ses tentatives
```

#### Authentification
JWT via `djangorestframework-simplejwt` :
- Token access : 24h
- Token refresh : 7 jours
- Rafraîchissement automatique côté React via intercepteur Axios

### Frontend — React + Vite

#### Technologies
- **React 18** + **React Router v6**
- **Zustand** — state management (auth)
- **Axios** — requêtes HTTP avec intercepteurs JWT
- **Tailwind CSS** — styling utility-first
- **react-hot-toast** — notifications
- **Lucide React** — icônes
- **Vite** — bundler ultra-rapide

#### Pages par rôle

**Étudiant**
- Dashboard avec stats personnelles
- Explorer les cours publiés
- Détail d'un cours + lecture des leçons
- Marquer les leçons comme terminées
- Passer les quiz interactifs
- Suivre sa progression

**Enseignant**
- Dashboard avec stats de ses cours
- Créer/modifier/supprimer des cours
- Publier ou dépublier un cours
- Ajouter des leçons (texte, PDF, vidéo)
- Créer des quiz QCM
- Consulter les résultats des étudiants

**Administrateur**
- Dashboard global (tous les utilisateurs, cours)
- Gestion de toutes les ressources

---

## 🔐 Sécurité

- Authentification JWT avec refresh automatique
- Permissions par rôle (IsTeacherOrAdmin, IsOwnerOrAdmin)
- CORS configuré pour le développement local
- Validation des données côté serveur (DRF serializers)
- Masquage des bonnes réponses pour les étudiants

---

## 🛠️ Développement

### Migrations après modification des modèles
```bash
cd backend
source venv/bin/activate
python manage.py makemigrations
python manage.py migrate
```

### Lancer les tests
```bash
cd backend
python manage.py test
```

### Build production frontend
```bash
cd frontend
npm run build
```

---

## 📦 Dépendances principales

### Backend
```
Django 5.0
djangorestframework 3.15
djangorestframework-simplejwt 5.3
django-cors-headers 4.3
django-filter 24.2
Pillow 10.3
```

### Frontend
```
react 18.3
react-router-dom 6.23
axios 1.7
zustand 4.5
tailwindcss 3.4
react-hot-toast 2.4
lucide-react 0.383
```

---

## 🌱 Améliorations possibles

- [ ] Upload vidéo natif (Cloudinary/AWS S3)
- [ ] Système de notifications en temps réel (WebSocket)
- [ ] Certificats de complétion PDF auto-générés
- [ ] Messagerie enseignant ↔ étudiant
- [ ] Tableau de bord analytique avancé (graphiques)
- [ ] Paiement en ligne (Stripe)
- [ ] Application mobile (React Native)
- [ ] Tests unitaires & d'intégration complets
- [ ] Déploiement Docker + CI/CD

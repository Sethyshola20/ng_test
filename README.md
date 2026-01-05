# Raccourcisseur d'URL

Un service de raccourcissement d'URL full-stack construit avec Django REST Framework et Next.js.

## 🚀 Démarrage Rapide

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et en cours d'exécution
- Git

### Lancer le Projet

```bash
# Cloner le dépôt
git clone <url-du-depot>
cd ng_test

# Démarrer tous les services
docker-compose up -d --build

# Attendre que les services soient prêts (environ 30 secondes)
docker-compose ps
```

### Accéder à l'Application

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **API Backend** | http://localhost:4000/api/urls/ |
| **Panel Admin** | http://localhost:4000/admin/ |

---

## 📋 Fonctionnalités

- **Raccourcissement d'URL** : Convertir des URLs longues en liens courts partageables
- **Détection des doublons** : Les mêmes URLs retournent le même code court
- **Copier dans le presse-papiers** : Copie en un clic
- **Validation de formulaire** : Validation côté client et serveur

---

## 🏗️ Architecture

```
ng_test/
├── docker-compose.yml      # Orchestration des services
├── ngback/                  # Backend Django REST
│   ├── url_shortner/
│   │   ├── models.py       # Modèle URL avec gestionnaire personnalisé
│   │   ├── services.py     # Couche logique métier
│   │   ├── viewset.py      # Points d'entrée API REST
│   │   ├── serializer.py   # Sérialiseurs requête/réponse
│   │   ├── views.py        # Gestionnaire de redirection
│   │   └── tests.py        # Suite de tests
│   └── mysite/             # Configuration projet Django
└── front/                   # Frontend Next.js
    ├── app/                # Pages App Router
    ├── components/         # Composants UI réutilisables
    └── lib/               # Utilitaires, API, validations
```

### Patterns de Conception Backend

- **Couche Service** : Logique métier isolée dans `services.py`
- **Pattern Repository** : `URLManager` personnalisé pour l'accès aux données
- **Annotations de type** : Annotations de type Python complètes

---

## 🔌 Référence API

### Créer une URL Courte

```bash
POST /api/urls/
Content-Type: application/json

{
  "long_url": "https://exemple.com/chemin/tres/long"
}
```

**Réponse** (201 Created) :
```json
{
  "id": 1,
  "long_url": "https://exemple.com/chemin/tres/long",
  "short_code": "aB3Cd5",
  "created_at": "2026-01-05T15:30:00Z"
}
```

### Obtenir une URL par Code

```bash
GET /api/urls/code/{short_code}/
```

### Redirection

```bash
GET /r/{short_code}/
```
Redirige vers l'URL originale.

---

## 🧪 Exécuter les Tests

```bash
# Exécuter les tests backend
docker-compose exec backend python3 manage.py test

# Exécuter avec sortie détaillée
docker-compose exec backend python3 manage.py test -v 2
```

---

## 🛠️ Développement

### Voir les Logs

```bash
# Tous les services
docker-compose logs -f

# Service spécifique
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Redémarrer les Services

```bash
# Redémarrer tout
docker-compose restart

# Redémarrer un service spécifique
docker-compose restart backend
```

### Accéder au Shell Django

```bash
docker-compose exec backend python3 manage.py shell
```

### Appliquer les Migrations

```bash
docker-compose exec backend python3 manage.py makemigrations
docker-compose exec backend python3 manage.py migrate
```

### Arrêter les Services

```bash
# Arrêter et conserver les données
docker-compose down

# Arrêter et supprimer toutes les données
docker-compose down -v
```

---

## 📁 Fichiers Clés

| Fichier | Objectif |
|---------|----------|
| `ngback/url_shortner/services.py` | Logique métier principale |
| `ngback/url_shortner/models.py` | Modèle de base de données |
| `ngback/url_shortner/tests.py` | Suite de tests complète |
| `front/app/page.tsx` | Composant UI principal |
| `front/lib/api/url.ts` | Client API frontend |
| `front/lib/errors.ts` | Utilitaires de gestion d'erreurs |

---

## 📊 Stack Technique

**Backend :**
- Python 3.12
- Django 5.1
- Django REST Framework
- PostgreSQL 17

**Frontend :**
- Next.js 16
- React Hook Form + Zod
- Tailwind CSS
- TypeScript

**DevOps :**
- Docker & Docker Compose


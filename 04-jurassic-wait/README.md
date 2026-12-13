# Jurassic Wait

Application web qui estime les temps d'attente de trois attractions d'un parc fictif (données synthétiques).

| Service | Rôle |
|---|---|
| `frontend` | Page React servie par Nginx, qui relaie `/api/` vers le backend |
| `backend` | API FastAPI et modèle entraîné (`backend/assets/jurassic_model.joblib`) |
| `mongo` | Collections `historical_waits` et `prediction_logs`, dans le volume `mongo_data` |

## Prérequis

- Docker avec Compose v2, Git.
- Python 3.12 pour le notebook ; Node.js 22 seulement pour développer le frontend.

Toutes les commandes partent de `04-jurassic-wait/`.

## 1. Préparer les données et le modèle

À faire une seule fois sur une installation neuve :

```bash
docker compose up -d mongo
python3.12 -m venv model_pipeline/.venv
model_pipeline/.venv/bin/pip install -r model_pipeline/requirements.txt
model_pipeline/.venv/bin/python -m ipykernel install --user --name jurassic-wait --display-name "Python 3.12 (.venv jurassic-wait)"
```

Ouvrir `model_pipeline/notebook_pipeline.ipynb` avec le noyau **Python 3.12 (.venv jurassic-wait)** et exécuter toutes les cellules. Le notebook remplit `historical_waits` et exporte le modèle. Les CSV de `model_pipeline/data/raw/` ne sont jamais modifiés.

## 2. Lancer l'application

```bash
docker compose up --build -d
docker compose ps
```

Ouvrir http://localhost:8080 quand les trois services sont `healthy`. Le démarrage ne relance ni l'ETL ni l'entraînement.

`docker compose down` arrête la stack et garde les données. `docker compose down -v` les efface.

## Journal des prédictions

Chaque prédiction réussie crée un document dans `jurassic_park.prediction_logs` : conditions reçues, trois estimations, nom et version du modèle, date UTC. Aucune donnée sur le visiteur n'est enregistrée. Une requête invalide (422) n'est pas journalisée.

Si MongoDB est indisponible, l'API répond 503 sans renvoyer d'estimation. Le détail de l'erreur reste dans les logs du serveur.

Ce journal permet de savoir ce qui a été prédit, quand et par quelle version du modèle. Il ne permet pas de mesurer la précision en production : il faudrait aussi les temps d'attente réellement observés pour calculer une MAE.

## Développement sans Docker

MongoDB reste lancé avec `docker compose up -d mongo`.

API, documentée sur http://127.0.0.1:8000/docs :

```bash
cp .env.example .env
python3.12 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/python -m uvicorn backend.main:app --reload
```

Frontend, sur http://localhost:5173 :

```bash
cd frontend
npm ci
npm run dev
```

Le frontend appelle `http://127.0.0.1:8000`, sauf si la variable `VITE_API_URL` indique une autre adresse. Cette variable est publique : ne jamais y mettre de secret.

## Tests et intégration continue

```bash
backend/.venv/bin/python -m pytest backend/tests
```

Les tests écrivent dans une base séparée, `jurassic_park_test`, supprimée à la fin.

Chaque Pull Request vers `develop`, `preprod` ou `main` lance les tests du backend et le build du frontend (`.github/workflows/jurassic-wait.yml`, à la racine du dépôt).

## Recette

Exécutée le 13 décembre 2026 sur la stack complète, sur http://localhost:8080.

| Scénario | Comment vérifier | Résultat obtenu |
|---|---|---|
| Ouverture | Ouvrir la page | Trois attractions, aucune estimation affichée |
| Santé | `curl http://localhost:8080/api/health` | 200, `ok`, version `1.0.0` |
| Demande valide | Samedi, 14 h, ensoleillé, hors vacances | 200, un seul appel ; 86, 78 et 59 min, identiques à la réponse de l'API |
| Journal | Compter les documents (commande ci-dessous) | 1 document de plus |
| Demande invalide | Envoyer `"hour": 99`, puis oublier `weather` | 422 deux fois, aucun document |
| Panne MongoDB | `docker compose stop mongo`, puis une demande valide | 503, message d'erreur dans la page, aucune estimation |
| Reprise | `docker compose start mongo`, puis une demande valide | 200, 1 document de plus |
| Persistance | `docker compose down`, puis `docker compose up -d` | 26 280 historiques et tous les logs toujours présents |

```bash
docker compose exec mongo mongosh --quiet jurassic_park --eval "db.prediction_logs.countDocuments()"

curl -i http://localhost:8080/api/predict -H "Content-Type: application/json" -d '{"day_of_week": "Saturday", "hour": 99, "weather": "Sunny", "is_school_holiday": 0}'
```

## Branches

| Branche | Rôle |
|---|---|
| `main` | Production |
| `preprod` | Recette |
| `develop` | Intégration, cible des Pull Requests |
| `feature/*` | Travail en cours, créée depuis `develop`, fusionnée par Pull Request |

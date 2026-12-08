# Jurassic Wait

Application web qui estime les temps d'attente de trois attractions d'un parc fictif (données synthétiques).

## Prérequis

Python 3.11 ou 3.12, Docker avec Compose v2, Git.

## Installation

Depuis `04-jurassic-wait/` :

```bash
cp .env.example .env

cd model_pipeline
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m ipykernel install --user --name jurassic-wait --display-name "Python 3.12 (.venv jurassic-wait)"
cd ..

docker compose up -d mongo
```

MongoDB écoute uniquement sur `127.0.0.1:27017` et conserve ses données dans le volume `mongo_data`.

Ouvrir ensuite `model_pipeline/notebook_pipeline.ipynb` avec le noyau **Python 3.12 (.venv jurassic-wait)**.

Les CSV de `model_pipeline/data/raw/` ne sont jamais modifiés.

## Branches

| Branche | Rôle |
|---|---|
| `main` | Production |
| `preprod` | Recette |
| `develop` | Intégration, cible des Pull Requests |
| `feature/*` | Travail en cours, créée depuis `develop`, fusionnée par Pull Request |

# 01 - Opération Glitch

Pipeline ETL (Extract, Transform, Load) pour restaurer le catalogue de jeux rétro de **Retro-Glitch Corp** :

1. **Extract** : chargement de `data/retro_games_corrupted.csv` avec pandas.
2. **Transform** : audit puis nettoyage dans le notebook `notebooks/01_data_cleaning.ipynb`.
3. **Load** : insertion des jeux nettoyés dans une collection MongoDB (export de contrôle : `data/clean_games.csv`).

> ⚠️ Le dataset est synthétique : les dates et prix sont fictifs.

## Structure

```
01-operation-glitch/
├── data/
│   ├── retro_games_corrupted.csv   # source fournie, jamais modifiée
│   └── clean_games.csv             # généré par le notebook
├── notebooks/
│   └── 01_data_cleaning.ipynb
├── assets/captures/
├── docker-compose.yml              # MongoDB local (tâche 8)
├── requirements.txt
└── README.md
```

## Installation

Prérequis : Python 3.10 à 3.13, VS Code avec les extensions **Python** et **Jupyter**.

### macOS / Linux

```bash
git clone https://github.com/Tomsonne/holbertonschool-data-prediction-bootcamp.git
cd holbertonschool-data-prediction-bootcamp/01-operation-glitch
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### Windows (PowerShell)

```powershell
git clone https://github.com/Tomsonne/holbertonschool-data-prediction-bootcamp.git
cd holbertonschool-data-prediction-bootcamp\01-operation-glitch
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

> Si PowerShell bloque l'activation : `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

### Vérifier l'installation

```bash
python --version
python -m pip show pandas numpy ipykernel | grep -E "^(Name|Version):"   # Windows : findstr "Name Version"
```

## Ouvrir le notebook

**Dans VS Code** (recommandé)

1. Ouvrir `notebooks/01_data_cleaning.ipynb`.
2. En haut à droite : **Select Kernel** → **Python Environments** → choisir `.venv`.
3. Exécuter les cellules (**Run All**).

**Dans le navigateur** (environnement activé)

```bash
jupyter notebook notebooks/01_data_cleaning.ipynb
```

## MongoDB (tâche 8)

```bash
docker compose up -d     # démarre MongoDB sur 127.0.0.1:27017
docker compose down      # arrête le conteneur (les données restent dans le volume)
```

Connexion avec MongoDB Compass : `mongodb://localhost:27017`.

## Avancement

- [x] 0. Préparation de l'environnement
- [x] 1. Importation et audit initial

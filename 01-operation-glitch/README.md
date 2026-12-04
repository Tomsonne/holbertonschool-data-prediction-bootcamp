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
│   └── compass_clean_games.png     # preuve du chargement (tâche 8)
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
python -m pip show pandas numpy ipykernel pymongo | grep -E "^(Name|Version):"   # Windows : findstr "Name Version"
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
docker compose ps        # le service mongodb doit être "Up"
docker compose down      # arrête le conteneur (les données restent dans le volume)
```

- Base : `retro_games`, collection : `clean_games` (créées au premier chargement par le notebook).
- Connexion avec MongoDB Compass : `mongodb://localhost:27017`.
- Le chargement vide uniquement la collection `clean_games` avant d'insérer : relancer la cellule ne crée pas de doublons.

> Si le conteneur reste à l'état `Created`, le port 27017 est déjà pris par un autre MongoDB local
> (vérifier avec `lsof -nP -iTCP:27017 -sTCP:LISTEN`). Arrêter ce service, puis relancer `docker compose up -d`.

## Résultats

| Étape | Lignes |
|---|---|
| Fichier source | 275 |
| Après suppression des doublons exacts | 249 |
| Après filtrage des prix (0 € < prix < 1 000 €) | 232 |
| Après second passage sur les doublons | **231** |

- 46 écritures de titres ramenées à 12 titres officiels.
- Genres manquants → `Unknown` ; prix manquants → médiane (31,80 €, valeur imputée).
- Dates converties en datetime (format français respecté) ; 28 dates inconnues conservées en `NaT` / `null`.
- 231 documents chargés dans `retro_games.clean_games`, identiques au CSV exporté.

## Avancement

- [x] 0. Préparation de l'environnement
- [x] 1. Importation et audit initial
- [x] 2. Doublons
- [x] 3. Titres harmonisés
- [x] 4. Valeurs manquantes
- [x] 5. Dates
- [x] 6. Prix aberrants et contrôle final
- [x] 7. Export et bilan
- [x] 8. Chargement MongoDB

## Révision

Ce projet a fait l'objet d'une révision : correction des fautes, harmonisation de la documentation et ajout de commentaires dans le code. Un cours reprenant les méthodes utilisées a également été créé : [cours_methodes_pandas_dataviz.ipynb](../cours/cours_methodes_pandas_dataviz.ipynb).

# 02 - E-Sport Analytics

Analyse exploratoire des performances et des salaires des joueurs d'une ligue e-sport fictive, avec **pandas**, **Matplotlib** et **Seaborn** dans un notebook Jupyter.

> ⚠️ Les données sont fictives (pseudos, équipes, salaires et statistiques de match).

## Données

| Fichier | Contenu |
|---|---|
| `data/esport_players.csv` | 50 joueurs : identifiant, pseudo, équipe, salaire (USD) |
| `data/esport_matches.csv` | 800 observations de match : joueur, classe de personnage, division, kills, deaths, dégâts, victoire |
| `data/dictionnaire_donnees.md` | Signification de chaque colonne et limites de lecture |

Les deux fichiers sont reliés par la colonne `player_id`. Un joueur apparaît sur plusieurs observations : après jointure, son salaire est répété sur chacune de ses lignes.

## Structure

```
02-esport-analytics/
├── data/
│   ├── esport_players.csv
│   ├── esport_matches.csv
│   └── dictionnaire_donnees.md
├── notebooks/
│   └── 02_esport_analysis.ipynb
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation

Prérequis : Python 3.10 à 3.13, VS Code avec les extensions **Python** et **Jupyter**.

### macOS / Linux

```bash
git clone https://github.com/Tomsonne/holbertonschool-data-prediction-bootcamp.git
cd holbertonschool-data-prediction-bootcamp/02-esport-analytics
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### Windows (PowerShell)

```powershell
git clone https://github.com/Tomsonne/holbertonschool-data-prediction-bootcamp.git
cd holbertonschool-data-prediction-bootcamp\02-esport-analytics
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

> Si PowerShell bloque l'activation : `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

### Vérifier l'installation

```bash
python --version
python -m pip check          # doit afficher "No broken requirements found."
```

## Ouvrir le notebook

**Dans VS Code** (recommandé)

1. Ouvrir `notebooks/02_esport_analysis.ipynb`.
2. En haut à droite : **Select Kernel** → **Python Environments** → choisir `.venv` de `02-esport-analytics`.
3. Exécuter les cellules (**Run All**).

**Dans le navigateur** (environnement activé)

```bash
jupyter notebook notebooks/02_esport_analysis.ipynb
```

## Résultats (circuit Pro)

Périmètre : 573 observations Pro sur 800 (les 227 observations Amateur restent dans `df_full`).

| Classe | Taux de victoire | Dégâts moyens | Observations |
|---|---|---|---|
| Archer | 85,4 % | 27 646 | 96 |
| Assassin | 77,3 % | 26 626 | 97 |
| Support | 30,1 % | 10 335 | 93 |
| Mage | 26,5 % | 13 638 | 98 |
| Warrior | 24,2 % | 9 997 | 99 |
| Tank | 21,1 % | 10 372 | 90 |

- Les classes sont jouées à des fréquences proches (90 à 99 observations) : la plus jouée, Warrior, n'est pas la plus efficace.
- Aucune tendance nette entre dégâts et salaire : r ≈ -0,04 sur les observations, r ≈ -0,14 avec une ligne par joueur.
- Limites : ces résultats décrivent des associations, pas des causes, et le salaire d'un joueur est répété sur chacune de ses observations.

> Matplotlib est limité à une version inférieure à 3.11 : à partir de cette version, le contrôle du graphique des taux de victoire échoue dans le notebook.

## Avancement

- [x] 0. Base d'opérations et dépendances
- [x] 1. Prise en main des données
- [x] 2. La grande réunion (Merge)
- [x] 3. Le filtre d'élite
- [x] 4. Révéler la méta (Le GroupBy)
- [x] 5. Dataviz 1 : L'art du Bar Chart
- [x] 6. Dataviz 2 : Le taux de victoire en un coup d'œil
- [x] 7. Dataviz 3 : Chercher la corrélation (Scatter Plot)
- [x] 8. Rapport exécutif

## Révision

Ce projet a fait l'objet d'une révision : correction des fautes, harmonisation de la documentation et ajout de commentaires dans le code. Un cours reprenant les méthodes utilisées a également été créé : [cours_methodes_pandas_dataviz.ipynb](../cours/cours_methodes_pandas_dataviz.ipynb).

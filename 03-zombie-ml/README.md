# 03 - Survie à l'Apocalypse Zombie

Premier projet de Machine Learning : construire avec **pandas** et **scikit-learn** un modèle de classification qui prédit une étiquette de survie (`survived`) à partir d'un profil fictif (âge, vitesse, arme, rations).

> ⚠️ Les données et le scénario sont entièrement fictifs. Voir [Limites du modèle](#limites-du-modèle).

## Données

| Fichier | Contenu |
|---|---|
| `data/zombie_survival.csv` | 1 000 observations fictives, 5 colonnes (fichier source, à ne pas modifier) |
| `data/dictionnaire_donnees.md` | Signification de chaque colonne |

## Structure

```
03-zombie-ml/
├── data/
│   ├── zombie_survival.csv
│   └── dictionnaire_donnees.md
├── notebooks/
│   └── 03_machine_learning.ipynb
├── .gitignore
├── requirements.txt
└── README.md
```

## Prérequis

- Python 3.10 à 3.13
- VS Code avec les extensions **Python** et **Jupyter**

Versions testées : Python 3.13.15, pandas 2.3.3, scikit-learn 1.9.1, Matplotlib 3.10.9, Seaborn 0.13.2, ipykernel 6.31.0. `requirements.txt` accepte des plages de versions : pip choisit celles qui conviennent à votre Python.

## Installation

### macOS / Linux

```bash
git clone https://github.com/Tomsonne/holbertonschool-data-prediction-bootcamp.git
cd holbertonschool-data-prediction-bootcamp/03-zombie-ml
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### Windows (PowerShell)

```powershell
git clone https://github.com/Tomsonne/holbertonschool-data-prediction-bootcamp.git
cd holbertonschool-data-prediction-bootcamp\03-zombie-ml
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

## Lancement

**Dans VS Code** (recommandé)

1. Ouvrir `notebooks/03_machine_learning.ipynb`.
2. En haut à droite : **Select Kernel** → **Python Environments** → choisir `.venv` de `03-zombie-ml`.
3. Cliquer sur **Restart**, puis **Run All**.

**Dans le navigateur** (environnement activé)

```bash
jupyter notebook notebooks/03_machine_learning.ipynb
```

## Limites du modèle

- Les données sont simulées : un bon score ici ne prouve pas que le modèle fonctionnerait dans la réalité.
- Une prédiction de classe (0 ou 1) n'est pas une probabilité réelle de survie.
- Les associations observées ne sont pas des causes : une arme liée à la survie dans les archives ne « fait » pas survivre.
- Ce projet sert à découvrir le Machine Learning, pas à prendre des décisions concernant de vraies personnes.

## Révision

Ce projet a fait l'objet d'une révision : correction des fautes, harmonisation de la documentation et ajout de commentaires dans le code. Un cours reprenant les méthodes utilisées a également été créé : [cours_machine_learning.ipynb](../cours/cours_machine_learning.ipynb).

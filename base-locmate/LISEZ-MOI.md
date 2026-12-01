# Base de connaissances LocMate

Tout ce que LocMate sait sur son métier, rangé en fiches courtes : droit monégasque, comptabilité de gestion, process, automatisations, documents, produit, stratégie, marque.

Elle sert à trois choses :
1. **Comprendre vite** : une fiche = un sujet, lisible en deux minutes.
2. **Décider** : les points ouverts sont marqués `à trancher` et regroupés dans [A-TRANCHER.md](A-TRANCHER.md) ; les décisions prises sont datées dans [DECISIONS.md](DECISIONS.md).
3. **Construire** : chaque fiche dit où la règle vit dans le produit, pour que le code et la base restent alignés. Claude lit cette base avant de travailler.

## Par où commencer
- [INDEX.md](INDEX.md) : toutes les fiches, une ligne chacune.
- [GLOSSAIRE.md](GLOSSAIRE.md) : le vocabulaire du métier et de LocMate.

## Les rubriques
| Dossier | Contenu |
|---|---|
| `01-droit-monaco` | Régimes de location, délais, obligations légales |
| `02-comptabilite` | Comptes mandants, encaissements, rapprochement, reversements, TVA, clôture |
| `03-process-metier` | Le quotidien d'une agence : entrée, vie du bail, sortie, relances, indexation |
| `04-automatisations` | Ce que LocMate fait seul : déclencheur → action → garde-fou |
| `05-documents` | Bail, mandat, engagement, avis d'échéance, quittances, états des lieux |
| `06-produit` | Offres, périmètre MVP, écrans, données, installation |
| `07-strategie-marche` | Marché, prix, pilotes, prospection, concurrence |
| `08-marque` | Identité, personnage LocMate, règles de design, ton |

## Faire vivre la base
- **Ajouter une fiche** : copier [_modele-fiche.md](_modele-fiche.md) dans la bonne rubrique, lui donner un identifiant (`RUBRIQUE-SUJET`), puis lancer `node base-locmate/outils/generer-index.mjs` : INDEX et A-TRANCHER se mettent à jour seuls.
- **Changer une règle** : modifier la fiche, mettre à jour `mis_a_jour`, et noter la décision dans DECISIONS.md si elle change le produit.
- **Après un échange avec une agence** : ce qu'on a appris devient une fiche ou complète une fiche existante.
- Le plus simple : dire à Claude « ajoute ça à la base » ; il crée ou met à jour la fiche et l'index.

---
id: DOC-MOTEUR-MODELES
titre: Le texte vit dans un modèle versionné, jamais dans le code
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DOC-BAIL-CONTROLES, DOC-MISE-EN-PAGE, DOC-CLAUSES-PERSONNALISEES]
sources: [maquette/src/contracts/engine.ts, maquette/src/contracts/libre.ts, maquette/src/contracts/words.ts, maquette/src/contracts/mandat/template.ts, maquette/src/contracts/engagement.ts, maquette/src/contracts/provisoire.ts]
---

# Le texte vit dans un modèle versionné, jamais dans le code

> **En bref** : chaque contrat est un modèle (le texte) plus des données (le bail). Le moteur remplit les variables, choisit les variantes, refuse de produire un document incomplet, puis sort une page A4 et un fichier Word identiques.

## Ce qu'il faut savoir
**Modèle versionné** : le texte juridique est un fichier de données avec un identifiant et une version (ex. « CIM-2025 », version « 2025.1 »). Une version 2026 s'ajoute comme un nouveau fichier, sans toucher au moteur.

**Variables** : emplacements `{{nom}}` remplis avec les données du bail (affichés en gras). Une variable vide reste visible pour être bloquée au contrôle final.

**Conditions** : un bloc de texte peut ne s'afficher que dans un cas (avec agence, preneurs au pluriel, cave, parking, état neuf ou bon, personne morale, électroménager, hors charges, plancher). Les variantes adaptées (singulier, société) portent leur justification.

**Montants en lettres** : LocMate écrit seul les nombres en toutes lettres, en orthographe traditionnelle (« quarante-deux mille euros », « un euro et cinquante centimes »), les dates (« 1er novembre 2026 ») et les étages (« 3e étage du Bloc A », « rez-de-chaussée »).

**Modèles remplaçables** : mandat, engagement et contrat provisoire ont une « rédaction provisoire », chacune isolée dans un seul fichier. L'agence peut y mettre son propre modèle sans toucher à l'écran.

**Contrat conservé** : avec le bail, LocMate garde les données saisies, les paramètres et la version du modèle au moment de la génération, pour réimprimer ou renouveler à l'identique.

## Dans LocMate
- Moteur (variables, conditions, rendu, détection des textes à compléter) : `maquette/src/contracts/engine.ts`.
- Nombres, montants et dates en lettres : `maquette/src/contracts/words.ts`.
- Contrat conservé (`LeaseContractRecord`) : `maquette/src/contracts/libre.ts`.
- Modèles remplaçables : `maquette/src/contracts/mandat/template.ts`, `maquette/src/contracts/engagement.ts`, `maquette/src/contracts/provisoire.ts`.

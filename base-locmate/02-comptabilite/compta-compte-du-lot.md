---
id: COMPTA-COMPTE-DU-LOT
titre: La comptabilité est tenue par lot, le propriétaire n'est qu'un regroupement
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-DEUX-COMPTABILITES, COMPTA-REVERSEMENTS, COMPTA-APPELS-DE-FONDS, COMPTA-EXPORTS-CABINET]
sources: [maquette/src/lib/lotAccounts.ts, maquette/src/lib/ledger.ts, maquette/src/lib/financeDocs.ts]
---

# La comptabilité est tenue par lot, le propriétaire n'est qu'un regroupement

> **En bref** : chaque bien a son propre compte (467 + lot). Tout y passe : loyers, honoraires, factures, reversements. Le compte d'un propriétaire n'est que la somme de ses lots.

## Ce qu'il faut savoir
Les comptables et commissaires aux comptes lisent par bien, jamais par propriétaire. LocMate suit cette règle, décidée le 22/10/2026.

**Un seul compte par lot**, sans sous-compte. Son intitulé suit l'ordre demandé par le cabinet : propriétaire · immeuble · lot. Son code est « 467 » suivi de l'identifiant du lot (9 caractères au plus).

Chaque écriture porte son lot, son bail (s'il y en a un) et son propriétaire.

Une opération d'un propriétaire sans lot désigné va sur son **premier lot** : il n'existe pas de compte propriétaire « hors lot ».

Un virement global au propriétaire, ou des honoraires, se **répartit entre ses lots au prorata** du net de chacun.

**Le disponible du lot** est ce qui revient au propriétaire à ce jour :

> disponible = net du mois − factures du lot hors relevé − part reversée + appels de fonds réglés + retenues sur dépôt affectées au lot

Le net du mois = loyer encaissé (avec sa TVA éventuelle) − honoraires − dépenses du propriétaire. Les provisions sur charges restent à part (voir COMPTA-PROVISIONS-CHARGES).

## Chiffres, délais, cas
| Mouvement du lot | Sens | Libellé type |
|---|---|---|
| Loyer reçu | + | « Loyer octobre 2026 encaissé · … » |
| Loyer payé d'avance | + | « Reste au compte du lot jusqu'à son échéance » |
| Honoraires | − | « Honoraires de gestion · 6 % · virés à l'agence avec leur facture » |
| Facture du lot | − | « Avancée par l'agence » ou « À régler depuis le compte du lot » |
| Appel de fonds réglé | + | « Appel de fonds AF-… réglé par le propriétaire » |
| Reversement | − | « Reversement au propriétaire (transmis, débit attendu) » |

## Dans LocMate
- Source unique pour Finances › Opérations › « Par bien », la fiche du bien (onglet « Comptabilité »), les relevés et les PDF : `useLotAccounts` dans `maquette/src/lib/lotAccounts.ts`.
- Code du compte : `lotAccountCode` dans `maquette/src/lib/ledger.ts`.
- Documents « Relevé de compte d'un lot », « Balance des comptes de lots », « Grand livre par lot » : `maquette/src/lib/financeDocs.ts`.

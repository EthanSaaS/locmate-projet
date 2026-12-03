---
id: COMPTA-REVERSEMENTS
titre: Reverser au propriétaire, sans que LocMate ne vire rien
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-12-03
liens: [COMPTA-COMPTE-DU-LOT, COMPTA-MOIS-DU-PAIEMENT, COMPTA-RELEVES-PROPRIETAIRES, COMPTA-RAPPROCHEMENT]
sources: [maquette/src/lib/finance.ts, maquette/src/data/types.ts, maquette/src/lib/status.ts, maquette/src/screens/Finances.tsx, maquette/src/store/store.ts]
---

# Reverser au propriétaire, sans que LocMate ne vire rien

> **En bref** : LocMate calcule ce qui revient à chaque propriétaire et prépare la liste des virements. L'agence approuve, saisit les virements dans sa banque, et le relevé suivant les confirme.

## Ce qu'il faut savoir
**Le net à reverser** d'un propriétaire, pour le mois :

> net = somme des nets de ses lots + solde reporté du mois précédent + ajustements et corrections

Net d'un lot = part loyer encaissée + TVA encaissée − honoraires − dépenses à la charge du propriétaire. Seul l'encaissé est reversé : « Loyer pas encore entièrement payé : seul l'encaissé est reversé. »

Ne sont jamais reversés : les dépôts de garantie (détenus pour les locataires) et les provisions sur charges (conservées pour la régularisation).

Le **solde reporté** explique chaque mouvement non réglé avec le reversement précédent : date, libellé, lot, montant, raison.

**Honoraires : une facture par propriétaire, un récapitulatif du mois.** Décision du 3/12/2026 : la facture est émise avec le relevé de gestion, à sa validation, et non plus au reversement comme décrit ci-dessous (la maquette ne le fait pas encore). Au reversement d'un propriétaire (et seulement le sien), sa facture d'honoraires se crée, car ses honoraires sont alors connus : numéro `HON-AAAA-MM-nn`. Le document du mois est un récapitulatif : le total des factures déjà émises, provisoire tant que des propriétaires restent à reverser, définitif quand tous le sont. Le virement des honoraires du compte mandant vers le compte de l'agence se fait par lots, sur plusieurs jours, sur la base des factures émises moins ce qui est déjà viré, jamais sur un total mensuel qui compterait des propriétaires pas encore reversés. Les revenus et la TVA de l'agence restent calculés sur les loyers encaissés (`feesIssuedTTC`, `selectors.ts`, `AgencyIncome.tsx`).

**Reversement calculé = loyer encaissé par l'agence.** Un propriétaire dont aucun loyer n'est identifié (net nul) n'est ni calculé ni validable : l'écran affiche « Loyer non encaissé ». L'alerte « Reversements calculés · N » (Carte, « Cette semaine ») compte les propriétaires au net positif et au statut calculé (`toValidateReversements`, `selectors.ts`).

**Deux familles d'alertes.** Celles qui suivent le calendrier de l'agence (avis, fenêtre des reversements, rapprochements, relances globales) et celles qui suivent ce que LocMate identifie dans le relevé bancaire (quittances prêtes, reversements calculés, relevés de gestion prêts).

**Ordre de virements : on génère d'abord, on transmet ensuite.** L'agence clique sur « Générer l'ordre de virements » : il reprend les reversements approuvés pas encore dans un ordre, crée le document PDF numéroté (`OV-AAAA-MM-JJ-n`, `transferOrderHtml`) et fige les montants. L'agence le fait signer par un responsable et le remet à la banque, puis clique sur « Transmis à la banque » : cela ne concerne que les virements du **dernier** ordre. Un seul ordre à transmettre à la fois (le dernier peut être annulé). L'agence peut faire plusieurs ordres, sur plusieurs jours, selon les loyers encaissés. Les reversements passent à « Transmis à la banque » à ce moment, la facture d'honoraires de chaque propriétaire se crée, et chaque virement est confirmé par le relevé bancaire suivant (`generateTransferOrder`, `transmitTransferOrder`, `cancelTransferOrder`, `store.ts`).

**Relevés de gestion.** Un relevé est prêt dès que le reversement du propriétaire est transmis ou confirmé : le loyer est connu et les charges sont imputées, il n'y a pas à attendre la fin du mois (`releveReady`, `selectors.ts`). Pour les autres propriétaires, le loyer n'a pas été encaissé. L'alerte « Relevés de gestion · N » (Carte, « Cette semaine ») renvoie à l'onglet Relevés de gestion existant : l'agence vérifie, ajoute ou non des factures, puis clique sur « Générer ce relevé » (ou « Générer les N relevés prêts »). Générer produit le PDF : un relevé s'ouvre en PDF (factures jointes listées en annexe) ; « Générer les N relevés prêts » télécharge un dossier .zip, un PDF par propriétaire.

**Factures jointes.** Un relevé peut recevoir une ou plusieurs factures du propriétaire (hors facture d'honoraires). Au produit réel, celles dont la dépense est déduite du net du mois sont proposées d'office ; l'agence en ajoute ou en retire avant de générer. Générées, elles sont annexées au PDF (une page par facture) et rangées dans le sous-dossier du propriétaire du .zip. La maquette garde le lien mais ne les joint pas encore au PDF.

**Cycle codé le 3/12/2026 (remplace les paragraphes ci-dessus quand ils disent autre chose).** Relevé créé automatiquement à partir de la date des relevés, dès qu'un loyer du propriétaire est reçu ; la validation du relevé émet la facture d'honoraires et calcule le reversement ; plusieurs ordres de virements peuvent attendre leur transmission. Le relevé porte tout ce qui s'est passé sur le bien dans le mois : charges du propriétaire déduites, charges du locataire avancées (« à rembourser par le locataire ») puis rendues au remboursement ; une dépense saisie après validation passe au relevé suivant, l'écriture reste à son mois.

**Corriger une charge.** Sur chaque facture (Finances › Opérations), « qui la supporte » (propriétaire, locataire, agence) et « réglée par » (compte du lot, avance de l'agence, à part) se choisissent à l'import et se corrigent ensuite. Réglée à part : sur le relevé pour information, sans effet sur le net, absente de l'avis. Relevé déjà validé : la correction est portée sur le suivant, en régularisation.

## Chiffres, délais, cas
| Élément | Valeur |
|---|---|
| Jour de reversement prévu au mandat (démo) | le 10 ou le 20 du mois |
| Liste des virements | Bénéficiaire, IBAN, montant, libellé (à copier) |
| Fichier SEPA à déposer en banque | « évolution prévue, non disponible dans cette version » |

## Dans LocMate
- Finances › Propriétaires › Reversements (« Étapes : calculé · approuvé · transmis à la banque · confirmé par relevé » ; « LocMate n'exécute aucun virement. ») : `Reversements` dans `maquette/src/screens/Finances.tsx`.
- Calcul : `ownerStatement` (`maquette/src/lib/finance.ts`) ; statuts `revStatusMeta` (`maquette/src/lib/status.ts`) ; type `Reversement` (`maquette/src/data/types.ts`).
- Actions `approveReversements`, `transmitReversements` : `maquette/src/store/store.ts`.

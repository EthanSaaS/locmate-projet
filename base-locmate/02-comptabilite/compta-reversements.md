---
id: COMPTA-REVERSEMENTS
titre: Reverser au propriétaire, sans que LocMate ne vire rien
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-12-01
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

**Au reversement d'un propriétaire** (et seulement le sien), sa facture d'honoraires se crée : ses honoraires sont alors connus (`transmitReversements`, `reversementDocs` dans `store.ts`). Chaque propriétaire avance à son rythme, selon l'arrivée de ses loyers ; il n'y a pas de date commune.

**Reversement calculé = loyer encaissé par l'agence.** Un propriétaire dont aucun loyer n'est identifié (net nul) n'est ni calculé ni validable : l'écran affiche « Loyer non encaissé ». L'alerte « Reversements calculés · N » (Carte, « Cette semaine ») compte les propriétaires au net positif et au statut calculé (`toValidateReversements`, `selectors.ts`).

**Deux familles d'alertes.** Celles qui suivent le calendrier de l'agence (avis, fenêtre des reversements, rapprochements, relances globales) et celles qui suivent ce que LocMate identifie dans le relevé bancaire (quittances prêtes, reversements calculés, relevés de gestion prêts).

**Document pour la banque.** Chaque envoi de virements produit un ordre de virements numéroté (`OV-date-n`, `transferOrderHtml` dans `financeDocs.ts`) : bénéficiaires, IBAN, montants, total, cases de signature du responsable et cachet. L'agence peut en envoyer plusieurs, sur plusieurs jours, selon les loyers encaissés. L'écran Reversements garde la liste des ordres déjà envoyés, chacun réimprimable.

**Relevés de gestion.** Les charges courantes se saisissent au fil du mois : au début du mois suivant, tous les relevés des propriétaires déjà reversés sont prêts (alerte « N relevés de gestion prêts à envoyer » dans « Cette semaine » ; `releveReady` dans `selectors.ts`). Pour les autres, le loyer n'a pas été encaissé.

**Étapes** : calculé (À préparer) → Approuvé → Transmis à la banque → Confirmé par relevé. Le montant transmis est figé au moment de la transmission.

Un reversement peut être **Bloqué** : par exemple « IBAN modifié récemment : confirmation du propriétaire requise avant tout virement. » Il peut aussi être Rejeté ou Annulé.

Un compte propriétaire au net négatif est « débiteur » et signalé dans les contrôles du mois.

En comptabilité, le virement se répartit entre les lots du propriétaire au prorata de leur net.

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

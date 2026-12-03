---
id: PROC-CALENDRIER-DU-MOIS
titre: Le calendrier du mois de l'agence
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-12-03
liens: [AUTO-CALENDRIER-ALERTES, PROC-APPEL-LOYERS, COMPTA-RAPPROCHEMENT, COMPTA-REVERSEMENTS]
sources: [maquette/src/data/calendar.ts, maquette/src/lib/monthCalendar.ts, maquette/src/domain/install.ts]
---

# Le calendrier du mois de l'agence

> **En bref** : chaque mois, l'agence a quatre rendez-vous fixes : envoyer les avis du mois suivant, reverser aux propriétaires, faire le rapprochement du mois et le rapprochement bancaire. Elle choisit les jours à l'installation ; LocMate les rappelle le jour J, puis en retard tant que ce n'est pas fait.

## Ce qu'il faut savoir
**Des fenêtres, pas des dates communes à tous.** L'envoi des avis et les reversements se règlent en fenêtre (« du 20 au 25 », « du 1er au 8 »). Les loyers arrivent petit à petit et chaque propriétaire est reversé quand ses loyers sont là : rien ne se fait à la même date pour tous. Une étape est « en cours » entre ses deux dates et « en retard » seulement après la dernière.

**La frise ne montre que ces étapes datées.** Loyers reçus, charges et opérations, relevés de gestion et honoraires se traitent au fil de l'eau (gestion courante) et n'y figurent pas. Sous « Reversements », le détail (combien restent à reverser) ne s'affiche qu'au survol. La mention « Dernier mois du trimestre » n'apparaît que le 3e mois du trimestre.

Les deux rapprochements restent des dates uniques : dernier jour du mois, ou jour N du mois suivant (le relevé est alors reçu).

Les reversements sont faits quand aucun propriétaire ayant un net positif n'attend plus son virement. Les avis et le rapprochement bancaire se marquent faits à la main.

Tant que les soldes de départ ne sont pas validés à l'installation, les reversements restent fermés.

**Cycle de référence (3/12/2026).** 1) À la date de l'agence, les avis d'échéance de tous les baux dont une période commence se créent (fréquence du bail : mensuelle, trimestrielle — la plus courante —, semestrielle ou annuelle), avec les sommes connues ce jour-là. 2) Chaque loyer reçu en entier crée sa quittance. 3) À partir de la date des relevés, le relevé de gestion de chaque propriétaire se crée au fur et à mesure de ses loyers. 4) L'agence joint les factures au relevé (un seul PDF) et le valide ; LocMate calcule alors le reversement des relevés validés dont les loyers sont reçus, puis les virements se transmettent à la banque. Le relevé n'est jamais provisoire : il porte pour le bien les mêmes sommes que l'avis d'échéance du locataire. Aucune étape n'attend que les autres propriétaires aient fini. Ce qui arrive après la création d'un document va au suivant, avec un libellé explicite ; en comptabilité l'opération reste à son mois. La maquette ne suit pas encore ce cycle sur plusieurs points (voir le document développeurs).

## Chiffres, délais, cas
| Rendez-vous | Jour par défaut |
|---|---|
| Avis d'échéance du mois suivant | Du 20 au 25 |
| Reversements aux propriétaires | Du 1er au 8 |
| Rapprochement du mois | Dernier jour du mois |
| Rapprochement bancaire | Le 5 du mois suivant |

## Dans LocMate
Paramètres › Calendrier du mois ; suivi chronologique du mois dans Finances ; alertes de la Carte ; étape « Vos finances » de l'installation.
Fichiers : `maquette/src/data/calendar.ts` (`DEFAULT_CALENDAR`), `maquette/src/lib/monthCalendar.ts` (`useMonthCalendar`, `calState`), `maquette/src/lib/monthCalendar.test.ts`, `maquette/src/domain/install.ts` (`financeLocked`).

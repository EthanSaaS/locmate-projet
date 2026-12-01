---
id: PROC-ETAT-DES-LIEUX
titre: Faire un état des lieux d'entrée ou de sortie sur téléphone
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-EDL-SUITES, PROC-RESTITUTION-DEPOT, PROC-ENTREE-LOCATAIRE, DOC-ETAT-DES-LIEUX]
sources: [maquette/src/data/edl.ts, maquette/src/screens/EtatDesLieux.tsx, maquette/src/store/store.ts]
---

# Faire un état des lieux d'entrée ou de sortie sur téléphone

> **En bref** : l'agent passe pièce par pièce sur son téléphone, un toucher par élément, une photo et une précision quand quelque chose ne va pas. Rien n'est réputé en bon état sans avoir été contrôlé. La signature verrouille le document et l'archive dans la fiche du bien.

## Ce qu'il faut savoir
Les pièces et les éléments à contrôler sont proposés selon le logement ; on peut ajouter, renommer ou retirer.

Un élément non contrôlé reste « non contrôlé ». Il n'est jamais considéré comme en bon état par défaut.

On relève aussi les compteurs, les clés remises et des observations générales. À la sortie, on note la nouvelle adresse du locataire (pour la restitution du dépôt).

La sortie lit l'état des lieux d'entrée sans jamais l'écraser. Pour chaque élément, LocMate propose une lecture ; l'agent valide ou corrige.

Le brouillon est enregistré à chaque saisie et copié sur le téléphone : on reprend après une coupure (réseau, appel, batterie).

Avant de signer, un récapitulatif permet de corriger les oublis et de choisir les suivis. La signature se fait au doigt ; une empreinte horodatée du contenu est calculée. Un état des lieux signé n'est plus modifiable.

## Chiffres, délais, cas
| État constaté | Abrégé |
|---|---|
| Neuf | Neuf |
| Bon état | Bon |
| Usure d'usage | Usé |
| Dégradé | Abîmé |
| Hors d'usage | HS |

| Sortie comparée à l'entrée | Lecture proposée |
|---|---|
| Meilleur état | Remis en état |
| Même état | Inchangé |
| Vieilli jusqu'à « usé » | Usure normale |
| « Abîmé » ou « HS » | Dégradation |

Anomalie = élément dégradé, hors d'usage, ou lu « dégradation ».

## Dans LocMate
Mission « État des lieux » sur mobile (`/edl/:id`). Offre Automatiser (`visit`). Absent de l'édition MVP.
Fichiers : `maquette/src/data/edl.ts` (`suggestVerdict`, `anomalies`, `contentHash`), `maquette/src/screens/EtatDesLieux.tsx`, actions `saveEdl`, `signEdl` dans `maquette/src/store/store.ts`.

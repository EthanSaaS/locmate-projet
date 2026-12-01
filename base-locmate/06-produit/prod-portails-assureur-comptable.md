---
id: PROD-PORTAILS-ASSUREUR-COMPTABLE
titre: Les espaces assureur et cabinet comptable
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-CONNECTER, PROD-PORTAIL-ARTISAN, COMPTA-EXPORTS-CABINET]
sources: [maquette/src/screens/InsurancePortal.tsx, maquette/src/screens/AccountantPortal.tsx, maquette/src/lib/exports.ts, memory/project-locmate.md]
---

# Les espaces assureur et cabinet comptable

> **En bref** : deux espaces par lien sécurisé, sans compte. L'assureur traite le dossier sinistre ; le cabinet comptable télécharge tout au format de son logiciel. Offre Connecter.

## Ce qu'il faut savoir
**Espace assureur.** L'agence transmet le dossier sinistre d'un incident. L'assureur enregistre le numéro de sinistre, missionne un expert, transmet une estimation, rend sa décision (franchise, refus motivé) et indique l'indemnisation. Tout revient dans l'incident ; « L'agence est prévenue dans LocMate ».

**Espace cabinet comptable.** « Lecture et export uniquement · aucune modification possible. » Le cabinet récupère écritures, balance, grand livre, relevés bancaires et pièces, voit si le compte mandant est justifié, et pose ses questions à l'agence (elles sont tracées).

**Plus lié depuis le 23/10/2026.** La refonte des Finances a retiré l'espace cabinet de l'interface agence : la route existe encore mais n'est plus proposée. L'agence exporte elle-même ses « Documents pour le comptable ».

## Chiffres, délais, cas
Formats d'export prévus :
| Format | Détail |
|---|---|
| FEC | Fichier des écritures comptables, structure standard |
| ACD · ComptaExpert | CSV point-virgule |
| Quadra · Cegid | ASCII Quadratus, largeur fixe |
| Sage 100 | CSV |
| Pennylane | CSV |
| Dext | Index des pièces et envoi des PDF |
| Excel | Écritures lisibles dans un tableur |

## Dans LocMate
`maquette/src/screens/InsurancePortal.tsx` (route `/assurance/:token`, droit `insurance_claims`), `maquette/src/screens/AccountantPortal.tsx` (route `/comptable/:token`, droit `accountant_portal`), formats dans `maquette/src/lib/exports.ts`. Documents simulés.

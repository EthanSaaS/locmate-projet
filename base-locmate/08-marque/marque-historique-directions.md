---
id: MARQUE-HISTORIQUE-DIRECTIONS
titre: Les directions visuelles, retenues et rejetées
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-DESIGN-PRO, MARQUE-FOND-CIEL, PROD-CARTE-MONACO, PROD-FINANCES]
sources: [memory/feedback-design-kycflow.md, memory/feedback-refonte-lumineux.md, memory/feedback-design-pro.md, memory/project-locmate.md, LocMate · directions visuelles.html]
---

# Les directions visuelles, retenues et rejetées

> **En bref** : l'historique des choix visuels, pour ne pas reproposer ce qui a déjà été refusé.

## Ce qu'il faut savoir
Chaque direction a été montrée sur le canvas avant d'être construite. Ce qui est retenu devient la référence ; ce qui est rejeté ne se repropose pas.

## Chiffres, délais, cas
| Date | Direction | Verdict |
|---|---|---|
| Oct. 2026 | v1 : tableau de bord dense, Geist et serifs | Rejetée (« nul ») |
| Oct. 2026 | v2-v3 : inspirées de KYC Flow | « Moyennes » ; ne plus ressembler à KYC Flow |
| Oct. 2026 | « Monaco vivant » : carte d'accueil, immeubles de verre bleu, calques | Retenue |
| 15/10/2026 | Carte illustrée « Riviera » | Abandonnée pour la vraie 3D |
| 26/10/2026 | « Monaco lumineux » (7 tailles de texte, arrondis 12/16/28, 2 ombres) | Livrée |
| 27/10/2026 | Mobile « Monaco lumineux » | Refusée ; mobile épuré à la place, sans carte sur l'app agence |
| 23/10/2026 | Accueil Finances en 3 chiffres + « À faire » | Refusé ; tableau de bord « façon Revolut » exigé |
| 29/10/2026 | Panneau de la Carte : variantes A, B, C, 1, 2, 3 | A retenue (compte mandant, Maintenant, À faire) |
| 29/10/2026 | Accueil compta : fil en 4 étapes, « guide en phrases », « une chose à la fois » | Refusés ; « Ce qui demande votre attention » retenu |
| 04/11/2026 | Recolorations (corail, framboise, lagon ; Riviera, Nuit, Méditerranée, Précision) | Rejetées (« pas du vibecode basique ») |
| 04/11/2026 | « Bureau, Rapport, Console » | Rejetées ; exploration arrêtée |
| 18/11/2026 | Fond « ADN de la LP » : A Brume, B Ciel, C Signature, D Mix, E Bandeau | D retenue, E retirée |
| 20/11/2026 | Trait blanc tracé main sous les titres | Retiré |

**Écrans protégés (`lm-keep`)** : la carte 3D et ses calques (revient aux développeurs), le tableau de bord Revolut des Finances. Les interfaces mobiles et la page d'accueil des offres sont aussi enveloppées par `lm-keep` ; toute modification du mobile passe d'abord par le canvas.

## Dans LocMate
`LocMate · directions visuelles.html` : les six variantes du panneau de la Carte (A retenue). Retour possible à l'état d'avant la refonte : tag git `avant-refonte-visuelle`.

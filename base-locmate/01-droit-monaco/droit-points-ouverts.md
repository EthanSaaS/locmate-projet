---
id: DROIT-POINTS-OUVERTS
titre: Questions juridiques encore ouvertes dans le référentiel
rubrique: 01-droit-monaco
statut: à trancher
mis_a_jour: 2026-11-27
liens: [DROIT-TEXTES-DE-REFERENCE, DROIT-1235-BAIL-ET-DECLARATION, DROIT-LOI-887, DROIT-1235-PAIEMENT-QUITTANCE, DROIT-ENREGISTREMENT-BAIL]
sources: [maquette/src/data/legal.ts, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Questions juridiques encore ouvertes dans le référentiel

> **En bref** : le référentiel liste cinq points ouverts, et la spécification en ajoute quelques-uns à confirmer avec l'agence. En attendant, LocMate les traite comme des réglages ou des rappels, jamais comme des blocages.

## Ce qu'il faut savoir
Règle de conduite : une règle non tranchée devient un paramètre ou un contrôle humain. LocMate n'invente pas de comportement légal et ne bloque pas un bail sur une règle non validée.

## Chiffres, délais, cas
| Sujet | Question | Traitement en attendant |
|---|---|---|
| Décision du Tribunal suprême du 12 juillet 2022 | Articles 1er, 14 et 39-1 de la loi n° 1.235 : quelle rédaction s'applique au classement des lots ? | Régime confirmé par le gestionnaire |
| Visa ou déclaration | La loi (art. 35) parle de visa ; l'arrêté (art. 3) d'une déclaration sous 8 jours avec copie du bail enregistré. Quand chacune s'applique ? | Visa noté dans « Démarches Habitat », déclaration suivie dans le dossier |
| Loi n° 887 : textes associés | Ordonnance-loi n° 669 et ordonnance souveraine d'application à consulter (dépôt, formalités, congé du bailleur) | Workflow configurable |
| Paiements partiels | Forme du reçu en cas de paiement partiel (la quittance est réservée au paiement total) | Quittance seulement pour une échéance réglée en totalité |
| Secteur libre | Aucune formalité administrative spécifique n'est codée | Bail CIM 2025 |
| Frais d'enregistrement du secteur protégé | Régime non confirmé pendant l'échange avec l'agence | Aucun taux proposé |
| Sous-location | Présentée comme strictement interdite : en faire un blocage système ? | Clause du bail et alerte en V1 |
| Méthode ICC « moyenne annuelle » | Déclencheur exact à lire dans le bail | Les deux méthodes proposées, l'utilisateur choisit |
| Indice Habitat (1.235) | Fonctionnement exact de l'indice | Source ou saisie vérifiée, aucune valeur inventée |
| Baux commerciaux et bureaux | Pas de workflow complet | Isolés du moteur habitation |
| Compliance | Critères précis des rappels | Rappels paramétrables, sans blocage |

## Dans LocMate
- Points ouverts du référentiel : `OPEN_POINTS` dans `maquette/src/data/legal.ts`.
- Points à confirmer avec l'agence : section 6 de `LocMate_Specification_Creation_Bien_Bail.docx`.

## À trancher
Chaque ligne du tableau ci-dessus est une décision ouverte.

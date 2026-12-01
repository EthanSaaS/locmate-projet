---
id: DOC-BAIL-CIM-CONDITIONS-GENERALES
titre: Bail CIM, les treize conditions générales en clair
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DOC-BAIL-CIM-PARAMETRES, DROIT-CONFORMITE-AMSF, DROIT-ENREGISTREMENT-BAIL, DOC-RELANCES]
sources: [maquette/src/contracts/cim-2025/source.txt]
---

# Bail CIM, les treize conditions générales en clair

> **En bref** : les conditions générales du bail CIM sont toutes « substantielles » : en manquer une, même ponctuellement, permet de résilier le bail. Elles couvrent sous-location, assurance, état des lieux, réparations, frais, visites, sanctions, juridiction et conformité.

## Chiffres, délais, cas
| Clause | Ce qu'elle dit |
|---|---|
| 1. Cession ou sous-location | Interdites, même en partie ou temporairement, sous peine de nullité et de résiliation |
| 2. Garanties | 2.1 lieux garnis de meubles (option) ; 2.2 respect du règlement de copropriété ; 2.3 aucun animal malfaisant ou bruyant ; 2.4 rien aux fenêtres ; 2.5 assurance des risques locatifs auprès d'une compagnie autorisée à Monaco, justifiée à l'entrée puis chaque année ; 2.6 clos et couvert, pas de garantie du trouble des tiers (art. 1565 Code civil monégasque) ; 2.7 chauffage à combustion lente interdit ; 2.8 pas de réduction de loyer sans accord ; 2.9 caves et ascenseurs sans garantie ; 2.10 décès du preneur ou cessation d'une société preneuse |
| 3. État des lieux | Contradictoire à l'entrée et à la sortie, sinon huissier ou expert aux frais du preneur ; contrôle des sanitaires ; preneur absent mais convoqué = état des lieux de l'agence valable ; travaux soumis à autorisation écrite ; indemnité d'au moins 3 fois le montant journalier par jour d'occupation sans bail |
| 4. Réparations | Réparations locatives à la charge du preneur ; ramonage, chaudière, climatisation, volets au moins une fois par an avec facture ; pas de percement dans marbres et carrelages ; repeindre si peintures neuves ; restituer toutes les clés |
| 5. Frais | Assurance, état des lieux, timbres d'enregistrement, honoraires d'agence et taxes à la charge du preneur ; abonnements souscrits par lui |
| 6. Visites | Préavis de 24 heures ; en cas de congé, de 10 h à 12 h et de 14 h à 18 h, du lundi au samedi ; visites de vente avec lettre recommandée ; refus = 500 € par infraction |
| 7. Clause résolutoire | Résiliation de plein droit 8 jours après une sommation ou un commandement restés sans effet ; frais : rappel simple (au-delà du 8e jour) 54 € TTC, commandement de payer (au-delà du 15e jour) 108 € TTC, selon le tarif de la CIM |
| 8. Clause pénale | 20 % des sommes dues et intérêt moratoire de 0,75 % par mois, capitalisé par trimestre |
| 9. Tolérances | Une tolérance du bailleur ne crée aucun droit |
| 10. Élection de domicile / juridiction | Domicile du preneur dans l'appartement loué ; tribunaux de Monaco seuls compétents |
| 11. Loi applicable | Droit et jurisprudence monégasques |
| 12. Enregistrement | Frais à la charge du preneur ; évaluation des charges annuelles pour les droits |
| 13. Conditions particulières | Entretien de l'électroménager (option) ; conformité : pièces du dossier AMSF (loi n° 1.362 modifiée) |

Une **clause résolutoire** met fin au bail automatiquement en cas de manquement, après mise en demeure. Une **clause pénale** fixe à l'avance une indemnité forfaitaire due en cas de retard.

## Dans LocMate
- Texte : `maquette/src/contracts/cim-2025/template.json` ; montants réglables : DOC-BAIL-CIM-PARAMETRES.
- Les options (clause 2.1, électroménager) se choisissent à la page « Options » du bail ; pour un bureau, aucune option standard : `maquette/src/screens/BailLibre.tsx`.

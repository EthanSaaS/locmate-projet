---
id: DOC-MANDAT
titre: Le mandat, créé ou importé à la prise en gestion d'un bien
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-MANDAT-VERSION-1, PROC-MISE-SOUS-GESTION, PROD-BIENS-ET-BAUX]
sources: [maquette/src/contracts/mandat/template.ts, maquette/src/screens/NewProperty.tsx, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Le mandat, créé ou importé à la prise en gestion d'un bien

> **En bref** : le mandat donne à l'agence le pouvoir de gérer ou de louer le bien. Dans « Nouveau bien sous gestion », il est soit importé (PDF déjà signé), soit créé dans LocMate, prérempli puis envoyé à la signature.

## Ce qu'il faut savoir
Le **mandat** est le contrat par lequel le propriétaire (le **mandant**) confie une mission à l'agence (le **mandataire**). Il existe un mandat par bien.

**Deux types** : « Gestion » (objet : la gestion locative ; honoraires sur les sommes encaissées pour le compte du mandant) ou « Location seule » (objet : la recherche d'un locataire et la conclusion du bail ; honoraires sur le loyer annuel hors charges).

**Importer un mandat existant** : PDF déjà signé ; la date de fin est lue dans le PDF ; un mandat expiré est refusé. Statut « Importé ». La page de vérification est sautée.

**Créer le mandat** : durée en années, honoraires en %, date de fin calculée. Page « Vérifiez le mandat » : récapitulatif à gauche avec « Modifier », mandat prérempli à droite (« Agrandir »). L'agence mandataire vient de Paramètres › Agence (nom, adresse, RCI, gérant). Une information manquante s'affiche « à compléter ». « Envoyer le mandat à la signature » crée le bien et le mandat au statut « Envoyé à la signature » et range le document « Mandat » dans le dossier du bien.

**Contenu du modèle** (rédaction provisoire) : titre « MANDAT DE GESTION » ou « MANDAT DE LOCATION » ; parties (mandant, puis l'agence mandataire) ; Article 1 · Objet ; Article 2 · Durée (début, fin) ; Article 3 · Honoraires ; signatures du mandant et du mandataire.

## Chiffres, délais, cas
| Statut | Sens |
|---|---|
| Envoyé à la signature | Mandat créé dans LocMate |
| Signé | Retour de signature (« Marquer comme signé » en démonstration) |
| Importé | PDF déjà signé déposé |
| Expiré | Date de fin passée : le bien ne peut pas être reloué avant renouvellement (« Renouveler le mandat pour 3 ans », simulé) |

## Dans LocMate
- Texte remplaçable par le modèle de l'agence : `maquette/src/contracts/mandat/template.ts`.
- Écran « Nouveau bien sous gestion » et ligne « Mandat » de la fiche du bien (section « Propriétaire et gestion ») : `maquette/src/screens/NewProperty.tsx`.

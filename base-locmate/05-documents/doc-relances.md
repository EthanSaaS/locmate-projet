---
id: DOC-RELANCES
titre: Relances et mise en demeure, la lettre et ses pièces jointes
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-MODELES-MESSAGES, DOC-AVIS-ECHEANCE, DOC-BAIL-CIM-CONDITIONS-GENERALES, PROC-RELANCES-IMPAYES, AUTO-RELANCES-LOYERS]
sources: [maquette/src/lib/relanceDocs.ts, maquette/src/lib/templates.ts]
---

# Relances et mise en demeure, la lettre et ses pièces jointes

> **En bref** : une relance pour impayé part avec une lettre en PDF qui détaille les échéances dues, et l'avis d'échéance de chaque mois concerné. Au troisième niveau, c'est une mise en demeure, valable seulement envoyée en recommandé.

## Ce qu'il faut savoir
**Trois niveaux** de relance, chacun avec son modèle de message :
1. « Rappel amiable » (J+5) ;
2. « Relance formelle » (J+15), avec une date limite à 8 jours ;
3. « Mise en demeure » (J+30), par courrier recommandé.

**La lettre** : nom et adresse du locataire ; au niveau 3, « Lettre recommandée avec accusé de réception » ; objet ; « Monaco, le … · bail … » ; texte du modèle ; tableau des échéances impayées (période, échéance, appelé, réglé, reste dû) avec le total restant dû ; virement sur le compte mandant avec la référence du bail ; liste des pièces jointes.

**Pièces jointes** : la lettre (« <objet> du <date>.pdf »), puis un avis par échéance impayée (« Avis d'échéance <mois>.pdf »). Ces avis n'ajoutent pas de reste dû : chaque mois impayé a déjà son propre avis.

**Mise en demeure** : « La mise en demeure n'est valable qu'envoyée par lettre recommandée avec accusé de réception : ce PDF est à imprimer et à envoyer par la poste. »

Côté bail CIM, la clause résolutoire joue 8 jours après une sommation restée sans effet ; le rappel simple est facturé 54 € TTC au-delà du 8e jour et le commandement de payer 108 € TTC au-delà du 15e jour.

## Dans LocMate
- Lettre et pièces jointes : `relanceHtml`, `relanceAttachments`, `attachmentHtml` dans `maquette/src/lib/relanceDocs.ts`.
- Modèles des trois niveaux : `maquette/src/lib/templates.ts` ; composition : `maquette/src/ui/RelanceComposer.tsx`, `maquette/src/ui/RelanceAttachments.tsx`.
- Écran Argent › Loyers › « Retards et relances ».

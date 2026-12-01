// La révision d'un loyer sur un indice, comme LocMate la calcule (clause « en chaîne »).
// Les taux sont des nombres : 0.03 pour 3 %. Le plancher et le plafond sont facultatifs.
function reviserLoyer({
  loyer,
  indiceReference,
  nouvelIndice,
  plancher = null,
  plafond = null,
  hausseSeulement = false,
}) {
  const variationIndice = nouvelIndice / indiceReference - 1;

  // Le plancher, puis le plafond, se comparent à la variation de l'indice.
  let variation = variationIndice;
  if (plancher !== null && variation < plancher) variation = plancher;
  if (plafond !== null && variation > plafond) variation = plafond;

  // Un seul arrondi, au centime, à la fin.
  let nouveauLoyer = Math.round(loyer * (1 + variation) * 100) / 100;

  // Clause « à la hausse seulement » : le loyer ne descend jamais.
  let maintenu = false;
  if (hausseSeulement && nouveauLoyer < loyer) {
    nouveauLoyer = loyer;
    maintenu = true;
  }

  return {
    nouveauLoyer,
    variationIndice,
    variationAppliquee: maintenu ? 0 : variation,
    // Le loyer baisse : l'agence doit confirmer avant d'appliquer.
    baisseAConfirmer: nouveauLoyer < loyer,
  };
}

// Exemple : le bail de Paolo Bianchi, dans la démonstration.
const resultat = reviserLoyer({
  loyer: 7800.00,          // loyer en cours
  indiceReference: 2086,   // ICC du 2e trimestre 2025
  nouvelIndice: 2103,      // ICC du 2e trimestre 2026
});

console.log(resultat.nouveauLoyer);     // 7863.57
console.log(resultat.variationIndice);  // 0.00815, soit +0,81 %
console.log(resultat.baisseAConfirmer); // false

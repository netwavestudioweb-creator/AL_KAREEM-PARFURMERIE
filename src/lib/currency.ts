/**
 * Prix en FCFA, milliers séparés à la française (espace fine insécable), comme Intl.NumberFormat.
 * Écrit à la main : Intl prenait près de 300 ms au démarrage de l'accueil sur un téléphone lent.
 */
export function formatFCFA(n: number) {
  return `${String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "\u202f")} FCFA`;
}

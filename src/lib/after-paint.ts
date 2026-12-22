/**
 * Lance un travail lourd (ouvrir un panneau, animer) juste après la prochaine image affichée :
 * le bouton touché réagit tout de suite, au lieu de rester figé pendant le calcul.
 */
export function afterPaint(work: () => void): void {
  requestAnimationFrame(() => setTimeout(work, 0));
}

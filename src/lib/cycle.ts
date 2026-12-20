/** Élément suivant de la liste, en boucle : sert à varier avatar et couleur d'un ajout à l'autre. */
export const next = <T>(list: readonly T[], cur: T): T => list[(list.indexOf(cur) + 1) % list.length]

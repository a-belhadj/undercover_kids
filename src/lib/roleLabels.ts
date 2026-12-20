import type { Role } from '../types/game'

export const ROLE_LABELS: Record<Role, string> = {
  civil: 'Civil',
  undercover: 'Undercover',
  mrwhite: 'Mr White',
}

/** Chapeau haut de forme blanc : il n'existe pas d'emoji de cette couleur. */
export const MR_WHITE_ICON = `${import.meta.env.BASE_URL}mr-white.svg`

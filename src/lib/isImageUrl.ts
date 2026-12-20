import { AVATAR_BASE } from '../types/game';

export function isImageUrl(value: string): boolean {
  return value.startsWith('http://') || value.startsWith('https://') || value.startsWith(AVATAR_BASE);
}

export function isImageUrl(value: string): boolean {
  return value.startsWith('http://') || value.startsWith('https://') || value.startsWith(import.meta.env.BASE_URL);
}

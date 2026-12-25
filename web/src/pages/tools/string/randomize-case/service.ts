import { acakBulat } from 'sundry/alat/acak';

export function randomizeCase(input: string): string {
  return input
    .split('')
    .map((char) =>
      acakBulat(2) ? char.toLowerCase() : char.toUpperCase()
    )
    .join('');
}

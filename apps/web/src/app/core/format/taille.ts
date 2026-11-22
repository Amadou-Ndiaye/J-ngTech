/** Taille lisible d'un fichier : « 850 Ko », « 2,4 Mo ». */
export function tailleLisible(octets: number): string {
  if (octets < 1024 * 1024) {
    return `${Math.max(1, Math.round(octets / 1024))} Ko`;
  }
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

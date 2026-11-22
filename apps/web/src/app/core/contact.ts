/** Coordonnées de contact affichées sur le site. */
export const CONTACT = {
  whatsappAffiche: '77 588 71 04',
  whatsappLien: 'https://wa.me/221775887104',
} as const;

/** Lien WhatsApp qui ouvre la conversation avec un message déjà rédigé. */
export function lienWhatsappAvecMessage(message: string): string {
  return `${CONTACT.whatsappLien}?text=${encodeURIComponent(message)}`;
}

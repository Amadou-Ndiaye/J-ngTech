/**
 * Coordonnées de contact du site.
 *
 * Le numéro n'est jamais affiché en clair sur le site : on montre seulement des liens
 * « WhatsApp ». Il reste forcément dans l'adresse du lien (wa.me/…), comme sur tout site.
 */
export const CONTACT = {
  whatsappLien: 'https://wa.me/221775887104',
} as const;

/** Lien WhatsApp qui ouvre la conversation avec un message déjà rédigé. */
export function lienWhatsappAvecMessage(message: string): string {
  return `${CONTACT.whatsappLien}?text=${encodeURIComponent(message)}`;
}

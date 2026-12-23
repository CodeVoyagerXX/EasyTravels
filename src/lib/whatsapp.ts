/** With no business number set, wa.me opens WhatsApp's own contact picker with the message ready. */
export const whatsappLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

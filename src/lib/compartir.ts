/** Texto que se comparte al terminar el sorteo (WhatsApp y menú de compartir del móvil). */
export function textoCompartir(nombreSorteo: string, origen: string): string {
  return `🎁 ¡Ya está hecho el sorteo del amigo invisible "${nombreSorteo}"! Mirad vuestro correo (y la carpeta de spam si no lo veis) para descubrir a quién os ha tocado.\n\n¿Quieres organizar otro? Puedes crearlo gratis aquí: ${origen}`;
}

export const enlaceWhatsApp = (texto: string): string => `https://wa.me/?text=${encodeURIComponent(texto)}`;

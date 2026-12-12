// URL de la aplicación web de Google Apps Script (termina en /exec).
export const API_URL = "https://script.google.com/macros/s/AKfycbxCrWByx0fzMyAgh-PE17d5oHxDSybhdoSqoHZrxNCuuhmEs7YX8L-Cd3hk6R_XbitD/exec";

export const EVENTO = {
  inicio: "2027-01-10T14:30:00-06:00",
  lugar: "Salón Caribe Lux",
  direccion: "San Pablo No. 3, Col. El Santuario, C.P. 09836, Iztapalapa, CDMX",
};

export const MAX_PERSONAS = 6;

// Fotos del carrusel: archivos en public/fotos/. "anio" es opcional; "texto" sirve de pie y de texto alternativo.
export const FOTOS: Array<{ archivo: string; texto: string; anio?: string }> = [
  { archivo: "carrusel-1.jpg", texto: "Antonia junto al árbol de Navidad" },
  { archivo: "carrusel-2.jpg", texto: "Toda la familia reunida" },
  { archivo: "carrusel-3.jpg", texto: "Antonia con sus hijas y nietas" },
  { archivo: "carrusel-4.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-5.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-6.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-7.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-8.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-9.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-10.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-11.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-12.jpg", texto: "Recuerdo de Antonia" },
  { archivo: "carrusel-13.jpg", texto: "Recuerdo de Antonia" },
];

// Foto detrás del "90" (archivo en public/fotos/).
export const FOTO_90 = "fotos/foto90.jpg";

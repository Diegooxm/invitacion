// URL de la aplicación web de Google Apps Script (termina en /exec).
export const API_URL = "https://script.google.com/macros/s/AKfycbxCrWByx0fzMyAgh-PE17d5oHxDSybhdoSqoHZrxNCuuhmEs7YX8L-Cd3hk6R_XbitD/exec";

export const EVENTO = {
  inicio: "2027-01-10T14:30:00-06:00",
  lugar: "Salón Caribe Lux",
  direccion: "San Pablo No. 3, Col. El Santuario, C.P. 09836, Iztapalapa, CDMX",
};

export const MAX_PERSONAS = 6;

// Cuando haya fotos: ponlas en public/fotos/ y agrégalas aquí. Con la lista vacía la sección no aparece.
export const FOTOS: Array<{ archivo: string; anio: string; texto: string }> = [];

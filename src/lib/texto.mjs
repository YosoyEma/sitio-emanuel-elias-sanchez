// Espacios que no se cortan: «n.º 48», «tomo II», «p. 36» quedan siempre juntos.
export const fino = (s) => String(s ?? '').replace(/(^|[\s(«])(n\.º|tomo|pp?\.) (?=[\dIVX])/g, '$1$2\u00a0');
// Une datos con un punto medio que nunca queda al principio de la línea.
export const junta = (xs) => xs.filter(Boolean).map(fino).join('\u00a0· ');

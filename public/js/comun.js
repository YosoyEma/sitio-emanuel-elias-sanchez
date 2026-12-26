// Funciones comunes a las páginas que se arman en el navegador.
// esc: escapa todo texto que se inserta como HTML y evita que se separen «n.º 48», «tomo II» o «p. 36».
window.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/(^|[\s(«])(n\.º|tomo|pp?\.) (?=[\dIVX])/g,'$1$2\u00a0');

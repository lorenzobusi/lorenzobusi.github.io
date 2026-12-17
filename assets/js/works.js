/* =========================================================
   I TUOI LAVORI
   Questo è l'unico file da modificare per aggiungere o
   cambiare un lavoro: la home e la pagina di ogni lavoro
   si costruiscono da qui.

   slug      nome nell'indirizzo (minuscole, numeri, trattini)
   title     titolo
   cat       categoria breve
   featured  true = compare nei 4 in evidenza in alto
   media     video in loop (mp4) — lascia null se non c'è ancora
   poster    fotogramma mostrato mentre il video carica
   ph        se manca il video: animazione provvisoria 0, 1 o 2
   year, type, tools, role, text, credits: per la pagina del lavoro
   process   facoltativo: immagini del processo [{ src: 'assets/img/…', alt: '…' }]
             lascialo vuoto [] e la sezione Processo non compare

   ✏️ I lavori 04–08 e i testi tra [ ] sono segnaposto.
   ========================================================= */
window.WORKS = [
  {
    slug: 'digital-sculpture',
    title: 'Digital Sculpture',
    cat: '3D / Motion',
    featured: true,
    media: 'assets/video/pietro-169.mp4',
    poster: 'assets/video/pietro-169.jpg',
    year: '[anno]', type: '[video, installazione…]', tools: '[software usati]', role: '[cosa hai fatto tu]',
    text: "[Due o tre righe: l'idea, il contesto, cosa succede a chi lo guarda.]",
    credits: ['[nome, ruolo]'],
    process: []
  },
  {
    slug: 'interactive-canvas',
    title: 'Interactive Canvas',
    cat: 'Coding / Web',
    featured: true,
    media: null, ph: 1,
    year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]',
    text: '[Descrizione del lavoro.]', credits: [], process: []
  },
  {
    slug: 'virtual-archive',
    title: 'Virtual Archive',
    cat: 'Installation',
    featured: true,
    media: null, ph: 2,
    year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]',
    text: '[Descrizione del lavoro.]', credits: [], process: []
  },
  {
    slug: 'lavoro-04',
    title: 'Lavoro 04',
    cat: 'Da definire',
    featured: true,
    media: 'assets/video/lore-169.mp4',
    poster: 'assets/video/lore-169.jpg',
    year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]',
    text: '[Descrizione del lavoro.]', credits: [], process: []
  },
  { slug: 'lavoro-05', title: 'Lavoro 05', cat: 'Da definire', media: null, ph: 1, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] },
  { slug: 'lavoro-06', title: 'Lavoro 06', cat: 'Da definire', media: null, ph: 2, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] },
  { slug: 'lavoro-07', title: 'Lavoro 07', cat: 'Da definire', media: null, ph: 0, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] },
  { slug: 'lavoro-08', title: 'Lavoro 08', cat: 'Da definire', media: null, ph: 1, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] }
];

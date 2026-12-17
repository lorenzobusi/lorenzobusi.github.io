/* =========================================================
   I TUOI LAVORI
   Questo è l'unico file da modificare per aggiungere o
   cambiare un lavoro: la home e la pagina di ogni lavoro
   si costruiscono da qui.

   slug      nome nell'indirizzo (minuscole, numeri, trattini)
   title     titolo (breve: è quello che compare nelle liste)
   subtitle  facoltativo: sottotitolo, compare sotto il titolo nella pagina del lavoro
   cat       categoria breve
   featured  true = compare nei 4 in evidenza in alto
   media     il video intero (mp4), usato nella pagina del lavoro — null se non c'è ancora
   preview   facoltativo: un loop corto e leggero (senza audio) per home e archivio;
             se manca, anche lì si usa "media"
   poster    fotogramma mostrato mentre il video carica
   audio     true = nella pagina del lavoro il video si sente (con il comando Audio on/off);
             in home e nell'archivio resta sempre muto
   ph        se manca il video: animazione provvisoria 0, 1 o 2
   year, type, tools, role, caption, text, credits: per la pagina del lavoro
   process   facoltativo: immagini del processo [{ src: 'assets/img/…', alt: '…' }]
             lascialo vuoto [] e la sezione Processo non compare

   ✏️ Interactive Canvas, Virtual Archive, i lavori 04–07 e i testi tra [ ] sono segnaposto.
   ========================================================= */
window.WORKS = [
  {
    slug: 'spectrogram',
    title: 'Spectrogram',
    subtitle: 'The sounds of Egypt',
    cat: 'Generative / Audio',
    featured: true,
    media: 'assets/video/canto-di-fumo-2.mp4',
    preview: 'assets/video/canto-di-fumo-2-anteprima.mp4',
    poster: 'assets/video/canto-di-fumo-2.jpg',
    audio: true,
    year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]',
    caption: 'Video 16:9, 1′10″, audio stereo',
    text: '[Descrizione del lavoro.]',
    credits: ['[registrazioni da xeno-canto: autori e licenze]'],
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
  { slug: 'lavoro-04', title: 'Lavoro 04', cat: 'Da definire', featured: true, media: null, ph: 0, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] },
  { slug: 'lavoro-05', title: 'Lavoro 05', cat: 'Da definire', media: null, ph: 1, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] },
  { slug: 'lavoro-06', title: 'Lavoro 06', cat: 'Da definire', media: null, ph: 2, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] },
  { slug: 'lavoro-07', title: 'Lavoro 07', cat: 'Da definire', media: null, ph: 0, year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]', text: '[Descrizione del lavoro.]', credits: [], process: [] }
];

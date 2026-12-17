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
   variants  facoltativo: altre versioni [{ src: 'assets/video/….mp4', poster: '….jpg', label: 'nome' }]
             compaiono come loop muti nella sezione Varianti della pagina del lavoro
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
    variants: [
      { src: 'assets/video/spectrogram-notturno.mp4', poster: 'assets/video/spectrogram-notturno.jpg', label: 'Notturno' },
      { src: 'assets/video/spectrogram-inchiostro.mp4', poster: 'assets/video/spectrogram-inchiostro.jpg', label: 'Inchiostro' },
      { src: 'assets/video/spectrogram-brina.mp4', poster: 'assets/video/spectrogram-brina.jpg', label: 'Brina' }
    ],
    year: '[anno]', type: '[tipo]', tools: '[software usati]', role: '[ruolo]',
    caption: 'Video 16:9, 1′10″, audio stereo',
    text: '[Descrizione del lavoro.]',
    credits: [
      'Registrazioni da xeno-canto.org, licenza CC BY-NC-SA 4.0: ridotte a mono, filtrate sotto i 120 Hz, normalizzate e tagliate in frammenti',
      'Sahara · Stanislas Wroza (XC1098182, XC1098186, XC1098263, XC1098280)',
      'Sahara · Guido O. Keijl (XC1102950, XC1102984)',
      'Sahara · maudoc (XC529746, XC530114)',
      'Sahara · Sven Normant (XC890131, XC890149)',
      'Sahara · Pere Josa (XC916037, XC916854)',
      'Sahara · Lars Lachmann (XC1045382)',
      'Sahara · Peter Alfrey (XC409762)',
      'Sahara · Geoffrey Monchaux (XC454909)',
      'Nilo · Gabriel Leite (XC700147, XC700150, XC700156, XC700160, XC700164)',
      'Nilo · Robson Silva e Silva (XC331071, XC331075)',
      'Nilo · Remco Hofland (XC537244)'
    ],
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

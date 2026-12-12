
const BASE = import.meta.env.BASE_URL;

export default {
  recipient: '[Prénom]',

  audio: `${BASE}audio/song.mp3`,
  litanie: `${BASE}text/litanie.txt`,

  moon: `${BASE}images/moon.jpg`,

  photos: [
    { src: `${BASE}images/photo-1.jpg`, caption: '' },
    { src: `${BASE}images/photo-2.jpg`, caption: '' },
    { src: `${BASE}images/photo-3.jpg`, caption: '' },
  ],

  portrait: {
    src: `${BASE}images/portrait.jpg`,
    message: ['Bruh']
  },

  finaleTitle: 'Joyeux anniversaire',

  dedication: [
    '[Dédicace finale — ligne 1]',
    '[Dédicace finale — ligne 2]',
    '[Signature]'
  ],
};

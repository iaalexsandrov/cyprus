// main.js server
import { initCursor, initUIInteractions } from './ui.js';
import { initCryptoEngine } from './crypto.js';

document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initUIInteractions();
    initCryptoEngine();
});

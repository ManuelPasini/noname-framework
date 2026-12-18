import '../src/js/main.js';
import './scss/docs.scss';
import { initSidebars } from './js/sidebar.js';

initSidebars();

if (document.querySelector('[data-playground]')) {
  import('./playgrounds.js');
}

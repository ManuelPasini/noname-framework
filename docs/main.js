import '../src/js/main.js';
import './scss/docs.scss';

if (document.querySelector('[data-playground]')) {
  import('./playgrounds.js');
}

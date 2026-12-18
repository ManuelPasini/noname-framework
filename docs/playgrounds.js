import Twig from 'twig/twig.min.js';
import { pageDefaults } from './content/site.js';
import { mountPlayground, registerTemplates } from './js/playground.js';

const roots = document.querySelectorAll('[data-playground]');
const render = registerTemplates(Twig, import.meta.glob([
  '../src/components/**/*.twig', './components/**/*-docs.twig'
], { query: '?raw', import: 'default', eager: true }));
const dispose = [];
const features = pageDefaults.sections.flatMap(section => section.features);
for (const root of roots) {
  const feature = features.find(item => item.id === root.dataset.playground);
  try {
    dispose.push(mountPlayground(root, feature, render, import.meta.env.BASE_URL));
  } catch (error) {
    console.error('Cannot initialize playground', root.dataset.playground, error);
  }
}
if (import.meta.hot) import.meta.hot.dispose(() => dispose.forEach(remove => remove()));

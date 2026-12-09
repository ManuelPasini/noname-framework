export const galleryImages = ["blu", "viola", "verde"].map((color, index) => ({
  src: `/images/demo-${index + 1}.jpg`,
  alt: `Composizione geometrica su fondo ${color}`
}));

export const pageDefaults = {
  htmlLang: "it",
  locale: "it_IT",
  description: "NoName Framework: base frontend modulare con Twig, SCSS e JavaScript.",
  keywords: "frontend framework, Twig, SCSS, JavaScript, componenti UI",
  schema: { name: "NoName Framework", inLanguage: "it-IT" }
};

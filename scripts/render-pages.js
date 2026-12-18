import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import Twig from "twig";
import { galleryImages, pageDefaults } from "../docs/content/site.js";
import { discoverPages } from "./discover-pages.js";

const root = resolve(import.meta.dirname, "../docs");
const navigation = pageDefaults.sections.map(({ output, label }) => ({ output, label }));

const isMultiline = control => ['textarea', 'rich_text'].includes(control.type);

// Show the actual demo wrapper and its data, including when JavaScript is disabled.
for (const feature of pageDefaults.sections.flatMap(section => section.features)) {
  if (!feature.playground) continue;
  // Keep the tab order consistent with the full-width rows.
  feature.playground.controls = feature.playground.controls.toSorted(
    (a, b) => Number(isMultiline(a)) - Number(isMultiline(b))
  );
  const wrapper = await readFile(resolve(root, "templates", feature.template), "utf8");
  const defaults = JSON.stringify(feature.playground.defaults, null, 2);
  feature.code = `{% set component = ${defaults} %}\n${wrapper.trim()}`;
}

await Promise.all(discoverPages().map(async ({ template, output: outputName }) => {
  const sections = pageDefaults.sections.filter(section => section.output === outputName);
  if (!sections.length) throw new Error(`Missing documentation section for ${outputName}`);
  const page = {
    ...pageDefaults,
    sections,
    heading: sections[0].heading,
    title: `${sections[0].label} — ${pageDefaults.name}`,
    output: outputName,
    url: outputName
  };
  const pageTemplate = Twig.twig({
    path: template,
    base: resolve(root, "../src/components"),
    async: false,
    rethrow: true
  });
  const schemaJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    ...page.schema,
    name: page.title,
    url: page.url,
    description: page.description
  });
  const output = resolve(root, page.output);

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, pageTemplate.render({
    page,
    navigation,
    schemaJson,
    gallery: {
      id: "documentation-gallery",
      label: "Landscape photographs",
      slidesDesktop: 2,
      images: galleryImages
    }
  }), "utf8");
}));

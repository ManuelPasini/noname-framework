import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import Twig from "twig";
import { galleryImages, pageDefaults } from "../docs/content/site.js";
import { discoverPages } from "./discover-pages.js";

const root = resolve(import.meta.dirname, "../docs");

// Show the actual demo wrapper and its data, including when JavaScript is disabled.
for (const feature of pageDefaults.sections.flatMap(section => section.features)) {
  if (!feature.playground) continue;
  const wrapper = await readFile(resolve(root, "templates", feature.template), "utf8");
  const defaults = JSON.stringify(feature.playground.defaults, null, 2);
  feature.code = `{% set component = ${defaults} %}\n${wrapper.trim()}`;
}

await Promise.all(discoverPages().map(async ({ template, output: outputName }) => {
  const page = {
    ...pageDefaults,
    output: outputName,
    url: outputName === "index.html" ? "/" : `/${outputName}`
  };
  const pageTemplate = Twig.twig({
    path: template,
    base: resolve(root, "../src/components"),
    async: false
  });
  const schemaJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    ...page.schema,
    url: page.url,
    description: page.description
  });
  const output = resolve(root, page.output);

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, pageTemplate.render({
    page,
    schemaJson,
    gallery: {
      id: "documentation-gallery",
      label: "Landscape photographs",
      slidesDesktop: 2,
      images: galleryImages
    }
  }), "utf8");
}));

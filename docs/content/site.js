export const galleryImages = [
  { src: "/images/yosemite.jpg", alt: "Yosemite Valley from Tunnel View" },
  { src: "/images/hoh-rainforest.jpg", alt: "Moss-covered branches in the Hoh Rain Forest" },
  { src: "/images/grand-prismatic-spring.jpg", alt: "Aerial view of Grand Prismatic Spring in Yellowstone" }
];

const name = "UncalledFor.";

const foundations = [
  {
    id: "typography", title: "Typography", template: "../components/typography/typography.twig",
    description: "Fluid typography with matching HTML utilities and Sass mixins.",
    utilities: [".text-{size}", ".weight-{100…900}", "@include text($size, $margin, $weight)"],
    code: '<p class="text-lg weight-700">Prominent title</p>'
  },
  {
    id: "spacing", title: "Spacing", template: "../components/spaces/spaces.twig",
    description: "Fluid margin and padding utilities with breakpoint variants.",
    utilities: ["--space-{size}", ".{m|p}[side]-{size}", ".{m|p}[side]-{breakpoint}-{size}"],
    code: '<div class="p-xs p-md-lg">Larger padding from 768px</div>'
  },
  {
    id: "grid", title: "Grid", template: "../components/grid/grid.twig",
    description: "Mobile-first grids with composable columns, spans, alignment, and gaps.",
    utilities: [".grid-cols-*", ".col-span-*", ".col-start-*", ".grid-auto-*", ".gap-*", ".order-*"],
    code: '<div class="grid grid-cols-1 grid-cols-md-2 gap-sm">\n  <div>First column</div>\n  <div>Second column</div>\n</div>'
  }
];

const primitives = [
  {
    id: "images", title: "Images", template: "../components/images/images.twig",
    description: "Responsive images with aspect ratio, fit, and position controlled by utility classes.",
    utilities: ["image.src", "image.alt", "image.class", "image.fit", "image.srcset", "image.mobile"],
    code: "{% include '../../src/components/image/image.twig' with { image: {\n  src: '/images/yosemite.jpg',\n  alt: 'Yosemite Valley from Tunnel View',\n  class: 'ratio-4-5 ratio-md-16-9'\n} } only %}"
  },
  {
    id: "video", title: "Video", template: "../components/video/video-docs.twig",
    description: "Native video with a poster, a play button, and optional mobile sources.",
    utilities: ["video.sources", "video.poster", "video.mobile", "video.tracks", ".ratio-*"],
    code: "{% include '../../src/components/video/video.twig' with { video: {\n  label: 'Flower close-up',\n  class: 'ratio-4-3 ratio-md-16-9',\n  sources: [{ src: '/videos/flower.mp4', type: 'video/mp4' }]\n} } only %}"
  }
];

const widthControl = {
  path: 'width', label: 'Width', type: 'select', options: ['content-width-full', 'content-width-8'],
  optionLabels: { 'content-width-full': 'Full', 'content-width-8': '8 columns' }
};
const titleControl = { path: 'title', label: 'Title', type: 'text' };
const textControls = [
  titleControl,
  { path: 'subtitle', label: 'Subtitle', type: 'text' },
  { path: 'rich_text', label: 'Body', type: 'rich_text' },
  widthControl,
  { path: 'alignment', label: 'Alignment', type: 'select', options: ['left', 'center', 'right'] }
];

const components = [
  {
    id: "header", title: "Header", template: "../components/header/header-docs.twig",
    description: "Site-wide header with a site name or logo, primary navigation, and submenus.",
    utilities: ["site", "brand_image", "primary_menu.items", "item.children"],
    code: "{% include 'header/header.twig' with {\n  site: site,\n  brand_image: brand_image,\n  primary_menu: primary_menu\n} only %}"
  },
  {
    id: "text", title: "Text", template: "../components/text/text-docs.twig",
    description: "Title, subtitle, and rich text with configurable width and alignment.",
    utilities: ["component.title", "component.subtitle", "component.rich_text", "component.width", "component.alignment"],
    playground: {
      defaults: {
        title: 'A text block', subtitle: 'Title, subtitle, and body',
        rich_text: '<p>Rich text supports <strong>emphasis</strong> and <a href="#wordpress">links</a>.</p>',
        width: 'content-width-8', alignment: 'left', embedded: false
      },
      controls: textControls
    }
  },
  {
    id: "editorial", title: "Editorial", template: "../components/editorial/editorial-docs.twig",
    description: "Image and text sit side by side from 768px and stack below it. The order is configurable.",
    utilities: ["component.title", "component.text", "component.layout", "component.ratio", "component.width", ".media", ".object-cover"],
    playground: {
      defaults: {
        layout: 'image-text', title: 'Image and text',
        text: '<p>Pair a <strong>project description</strong> with an image. Explore the <a href="index.html#images">image options</a>.</p>',
        ratio: 'ratio-4-3', width: 'content-width-full', image: galleryImages[0]
      },
      controls: [
        titleControl,
        { path: 'text', label: 'Body', type: 'rich_text' },
        { path: 'layout', label: 'Order', type: 'select', options: ['image-text', 'text-image'] },
        { path: 'ratio', label: 'Image ratio', type: 'select', options: [
          'ratio-1-1', 'ratio-4-3', 'ratio-3-2', 'ratio-16-9',
          'ratio-21-9', 'ratio-4-5', 'ratio-3-4', 'ratio-9-16'
        ] },
        widthControl
      ]
    }
  },
  {
    id: "full-screen", title: "Full Screen", template: "../components/full-screen/full-screen-docs.twig",
    description: "Full-screen section with a background image and a Text overlay.",
    utilities: ["component.background_image.src", "component.text", ".full-screen", ".h-screen"],
    playground: {
      defaults: {
        background_image: { src: galleryImages[0].src },
        text: {
          title: 'A full-screen section', subtitle: 'Text over a background image',
          rich_text: '<p>Layer <strong>formatted text</strong> over a photograph with the <a href="#text">Text component</a>.</p>',
          width: 'content-width-full', alignment: 'center', embedded: true
        }
      },
      controls: textControls.map(control => ({ ...control, path: 'text.' + control.path }))
    }
  },
  {
    id: "listing-post", title: "Listing Post", template: "../components/listing-post/listing-post-docs.twig",
    description: "Post cards with image, date, title, and excerpt in a one- to three-column grid.",
    utilities: ["component.title", "component.posts", ".grid-cols-md-2", ".grid-cols-lg-3"],
    code: "{% include '../../src/components/listing-post/listing-post.twig' with { component: {\n  title: 'Latest posts',\n  posts: posts\n} } only %}"
  },
  {
    id: "gallery", title: "Gallery", template: "../components/gallery/gallery-docs.twig",
    description: "A Swiper gallery with independent navigation and a configurable number of slides on desktop.",
    utilities: ["gallery.id", "gallery.label", "gallery.images [{ src, alt }]", "gallery.slidesDesktop"],
    code: "{% include 'gallery/gallery.twig' with { gallery: {\n  id: 'landscapes', label: 'Landscape photographs',\n  images: images, slidesDesktop: 2\n} } only %}"
  }
];

export const documentationPages = [
  {
    output: "index.html", label: "Framework", heading: name, anchor: "framework",
    sections: [
      { id: "foundations", title: "Foundations", features: foundations },
      { id: "primitives", title: "Primitives", features: primitives }
    ]
  },
  {
    output: "components.html", label: "Components", heading: "Components",
    sections: [{ id: "components", title: "Component library", features: components }],
    integration: { id: "wordpress", title: "WordPress integration", template: "../components/wordpress/workflow.twig" }
  }
];

export const pageDefaults = {
  name,
  sections: documentationPages.flatMap(page => page.sections),
  tagline: "Nobody asked for it. It works anyway.",
  htmlLang: "en",
  locale: "en_US",
  description: "A front-end framework and a library of reusable Twig components with optional WordPress integration.",
  keywords: "frontend framework, Twig, SCSS, JavaScript, UI components",
  schema: { name, inLanguage: "en-US" }
};

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  name: string;
  kicker: string;
  role: string;
  year: string;
  blurb: string;
  stack: string[];
  links: ProjectLink[];
  flagship?: boolean;
}

export const projects: Project[] = [
  {
    slug: "maildeno",
    name: "Maildeno",
    kicker: "Open-source email infrastructure",
    role: "Founder & principal engineer",
    year: "2026 →",
    flagship: true,
    blurb:
      "An embeddable email template editor and a zero-dependency renderer built on a Rust → WebAssembly engine. Design a template once, render it to HTML, MJML or React Email anywhere JavaScript runs, and switch ESPs without rewriting it. Plus official SDKs for Python, PHP and JavaScript, and a documentation site with API references, integration cookbooks and deliverability guidance.",
    stack: ["Vue 3", "TypeScript", "Rust", "WebAssembly", "Antora"],
    links: [
      { label: "maildeno.com", href: "https://maildeno.com" },
      { label: "Editor", href: "https://github.com/maildeno/editor" },
      { label: "Renderer", href: "https://github.com/maildeno/renderer-js" },
    ],
  },
  {
    slug: "intellitoggle",
    name: "IntelliToggle",
    kicker: "Feature flags as a service",
    role: "Frontend engineer · Aortem",
    year: "2025",
    blurb:
      "Contributed to a SaaS feature-flag platform, including its OpenFeature-compliant provider SDK, and wrote the SDK documentation and developer articles that integrators lean on.",
    stack: ["OpenFeature", "TypeScript", "Nuxt", "Craft CMS"],
    links: [],
  },
  {
    slug: "data-insight",
    name: "Data Insight",
    kicker: "Small-business analytics",
    role: "Solo build",
    year: "",
    blurb:
      "A Next.js and FastAPI platform that ingests Excel and JSON sources and surfaces analytics for small businesses, so the numbers stop living in spreadsheets.",
    stack: ["Next.js", "FastAPI", "Python", "TypeScript"],
    links: [{ label: "Live demo", href: "https://norw-insight.vercel.app/" }],
  },
  {
    slug: "norw-studio",
    name: "Norw Studio",
    kicker: "Movies & TV, streamed",
    role: "Solo build",
    year: "",
    blurb:
      "A movie and TV streaming interface that integrates the TMDB API for real-time catalogue updates.",
    stack: ["React", "TypeScript", "Axios", "TMDB API"],
    links: [
      { label: "Live demo", href: "https://norw.netlify.app/" },
      { label: "Code", href: "https://github.com/noruwa03/movie-app" },
    ],
  },
];

/** Earlier experiments that used to live on the old site. Kept small on purpose. */
export const archive: ProjectLink[] = [
  { label: "Survey Form", href: "https://survey-e87h.onrender.com" },
  { label: "Shopper Cart", href: "https://ecommerce-firebase-sigma.vercel.app/" },
  { label: "Dictionary App", href: "https://dictionary-app-vert.vercel.app/" },
];

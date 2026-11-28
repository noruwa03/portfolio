/**
 * Everything personal lives here — edit this file and the whole site follows.
 */
export const profile = {
  name: "Noruwa Obaseki",
  firstName: "Noruwa",
  /** One line, used in the page title and the structured data. */
  role: "Software developer & product engineer",
  /** The floating chips on the portrait in the hero, in order. Keep each short. */
  roles: ["Software developer", "Product engineer", "Open-source author", "Founder"],
  /**
   * Fallback only. Netlify and Vercel builds pick their own production URL automatically, and
   * NUXT_PUBLIC_SITE_URL=https://your-domain.tld always wins. Set your real domain here once you have one.
   */
  siteUrl: "https://noruwa.com",
  email: "noruwaobaseki@gmail.com",
  timezone: "Africa/Lagos",
  location: "Nigeria · working remotely",
  headline: "I build the tools other developers build on.",
  description:
    "Software developer and product engineer. I build open-source tools other developers build on: Maildeno, an embeddable email editor with a Rust → WebAssembly renderer, and BuildCanvas, an embeddable plan and 3D editor for buildings, machine parts and well sites. Based in Nigeria, working worldwide.",
  /** ≤ 160 characters, used for the meta description and social cards. */
  metaDescription:
    "Software developer and product engineer. Maker of Maildeno (email editor + Rust → WebAssembly renderer) and BuildCanvas (plan and 3D editor). Try both live.",
  links: {
    github: "https://github.com/noruwa03",
    linkedin: "https://www.linkedin.com/in/obaseki-noruwa",
    devto: "https://dev.to/noruwa",
    x: "https://x.com/noruwaobaseki",
    cal: "https://cal.com/noruwa",
    resume: "/Noruwa_Obaseki_Resume.pdf",
    maildeno: "https://maildeno.com",
    editorRepo: "https://github.com/maildeno/editor",
    rendererRepo: "https://github.com/maildeno/renderer-js",
    editorNpm: "https://www.npmjs.com/package/@maildeno/editor",
    rendererNpm: "https://www.npmjs.com/package/@maildeno/renderer",
    buildcanvasNpm: "https://www.npmjs.com/package/@buildcanvas/editor",
    pypi: "https://pypi.org/user/noruwa/",
  },
} as const;

/** Section anchors, in page order. Drives the nav, the bead progress string and the scroll-spy. */
export const sections = [
  { id: "top", label: "Top", nav: false },
  { id: "workshop", label: "Maildeno", nav: true },
  { id: "buildcanvas", label: "BuildCanvas", nav: true },
  { id: "engineering", label: "Engineering", nav: true },
  { id: "work", label: "Work", nav: true },
  { id: "experience", label: "Experience", nav: true },
  { id: "roots", label: "Roots", nav: true },
  { id: "writing", label: "Writing", nav: true },
  { id: "contact", label: "Contact", nav: true },
] as const;

export type SectionId = (typeof sections)[number]["id"];

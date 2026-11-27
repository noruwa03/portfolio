/**
 * Everything personal lives here — edit this file and the whole site follows.
 */
export const profile = {
  name: "Noruwa Obaseki",
  firstName: "Noruwa",
  role: "Product engineer",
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
    "Product-focused full-stack engineer and founder of Maildeno. I build open-source email infrastructure — an embeddable editor and a Rust → WebAssembly renderer — plus SDKs and developer tooling. Based in Nigeria, working worldwide.",
  /** ≤ 160 characters, used for the meta description and social cards. */
  metaDescription:
    "Product engineer and founder of Maildeno — an open-source email editor and a Rust → WebAssembly renderer. Try the live demo. Nigeria, working worldwide.",
  links: {
    github: "https://github.com/noruwa03",
    linkedin: "https://www.linkedin.com/in/obaseki-noruwa",
    devto: "https://dev.to/noruwa",
    x: "https://x.com/obasekinoruwa",
    cal: "https://cal.com/noruwa",
    resume: "/Noruwa_Obaseki_Resume.pdf",
    maildeno: "https://maildeno.com",
    editorRepo: "https://github.com/maildeno/editor",
    rendererRepo: "https://github.com/maildeno/renderer-js",
    editorNpm: "https://www.npmjs.com/package/@maildeno/editor",
    rendererNpm: "https://www.npmjs.com/package/@maildeno/renderer",
    pypi: "https://pypi.org/user/noruwa/",
  },
} as const;

/** Section anchors, in page order. Drives the nav, the bead progress string and the scroll-spy. */
export const sections = [
  { id: "top", label: "Top", nav: false },
  { id: "workshop", label: "Workshop", nav: true },
  { id: "engineering", label: "Engineering", nav: true },
  { id: "work", label: "Work", nav: true },
  { id: "experience", label: "Experience", nav: true },
  { id: "roots", label: "Roots", nav: true },
  { id: "writing", label: "Writing", nav: true },
  { id: "contact", label: "Contact", nav: true },
] as const;

export type SectionId = (typeof sections)[number]["id"];

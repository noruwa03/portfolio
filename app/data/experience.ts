export interface Role {
  company: string;
  title: string;
  period: string;
  place: string;
  points: string[];
  stack: string[];
  current?: boolean;
}

export const roles: Role[] = [
  {
    company: "Maildeno",
    title: "Founder & Principal Engineer",
    period: "Jan 2026 – Present",
    place: "Nigeria · Remote",
    current: true,
    points: [
      "Designed and published two MIT-licensed npm packages that form an ESP-agnostic template layer, so teams can switch email providers without rewriting templates.",
      "Built a drag-and-drop editor in Vue 3 and TypeScript, shipped as a native custom element that embeds in React, Angular, Svelte or plain HTML.",
      "Compiled the rendering engine from Rust to WebAssembly: byte-identical HTML, MJML and React Email on Node, browsers, Cloudflare Workers, Vercel Edge and Deno.",
    ],
    stack: ["Vue 3", "TypeScript", "Rust", "WebAssembly", "Nuxt", "FastAPI", "PostgreSQL"],
  },
  {
    company: "Aortem",
    title: "Frontend Engineer",
    period: "Sep 2025 – Jan 2026",
    place: "New York, USA · Remote",
    points: [
      "Contributed to the IntelliToggle SaaS feature-flag platform, including its OpenFeature-compliant provider SDK.",
      "Built reusable component systems for dynamic websites with Twig and Craft CMS.",
      "Wrote SDK documentation and developer-facing articles to support external integrators.",
    ],
    stack: ["TypeScript", "OpenFeature", "Twig", "Craft CMS"],
  },
  {
    company: "Clapmi",
    title: "Frontend Engineer (Contract)",
    period: "Feb 2025 – Mar 2025",
    place: "Nigeria · Remote",
    points: [
      "Built responsive UI components from Figma designs, including client-side form validation and in-browser image editing (crop, rotate, resize).",
    ],
    stack: ["Nuxt", "TypeScript", "Vuetify", "Sass"],
  },
  {
    company: "Ecolabz",
    title: "Frontend Developer",
    period: "Jun 2022 – Jan 2023",
    place: "Tanzania · Remote",
    points: [
      "Partnered with the UI/UX designer on a responsive marketing site — a 20% improvement in user engagement, measured through usability testing.",
      "Integrated the Mailchimp API to automate campaign communication, contributing to a 10% increase in email click-through rate.",
    ],
    stack: ["React", "Firebase", "Vercel", "Mailchimp API"],
  },
  {
    company: "Rendex",
    title: "Web Developer",
    period: "Mar 2021 – May 2022",
    place: "Nigeria · Remote",
    points: [
      "Built an agricultural inventory management system with Laravel, Vue.js and MySQL, including automated reporting that replaced a manual spreadsheet process.",
    ],
    stack: ["Laravel", "Vue.js", "MySQL", "PHP"],
  },
];

export const education = {
  degree: "BEng, Petroleum Engineering",
  school: "University of Benin",
  place: "Benin City, Nigeria",
  period: "2016 – 2021",
  note: "Second Class Honours, Upper Division (2:1)",
};

export const certifications = [
  {
    title: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    period: "Jul 2025 – Jul 2028",
    href: "https://www.credly.com/badges/dc317eac-b662-4e1b-a6d4-b7504a2ac473",
  },
  {
    title: "Microsoft Certified: Power BI Data Analyst Associate",
    issuer: "Microsoft",
    period: "Apr 2024 – 2027",
    href: "https://learn.microsoft.com/en-us/users/noruwaobaseki-2373/credentials/6f7e10f63e5990be",
  },
];

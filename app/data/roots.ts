/**
 * Copy for the "Roots" section.
 *
 * DRAFT — written to match the site's visual language (Edo / Benin City craft traditions) and to be
 * edited in your own voice. Only facts that can be checked are stated as facts (the lost-wax process,
 * the Igun guild on Igun Street in Benin City, coral beads in Edo royal regalia). Anything personal —
 * what these traditions mean to you — is yours to add, soften or remove. To drop the section entirely,
 * delete it from `sections` in profile.ts and from app/pages/index.vue.
 */
export const roots = {
  lede:
    "This site doesn’t use a template. Its look is borrowed from the craft traditions of Benin City, in Edo State, Nigeria — where I studied — and so are three ideas I try to build by.",
  plates: [
    {
      n: "01",
      kicker: "The Igun guild",
      title: "Cast with patience",
      body:
        "On Igun Street in Benin City, the guild of brass casters has worked by the lost-wax method for centuries: a form is modelled in wax, sealed in clay, and the wax is melted out so molten brass can take its place. The mould is broken to free the piece — so every casting is made once, and made carefully.",
      principle: "I’d rather get it right before it ships than patch it after.",
    },
    {
      n: "02",
      kicker: "Coral regalia · ivie",
      title: "Small beads, strung well",
      body:
        "In Edo royal regalia, coral beads — ivie — are strung into crowns, collars and garments. Each bead is simple on its own. Strung together with care, they become something that carries weight.",
      principle: "Maildeno is built the same way: small blocks, rows and merge tags that compose into a whole template.",
    },
    {
      n: "03",
      kicker: "A craft, handed down",
      title: "Pass it on",
      body:
        "The Igun guild’s craft is handed down through its families, generation to generation. It survives because it is taught, not hoarded.",
      principle: "So my tools are MIT-licensed, and I write the docs. A craft is only worth something if others can pick it up.",
    },
  ],
  note:
    "The bead-net behind the hero echoes the coral beadwork of Edo regalia; the string of beads down the left edge tracks how far you’ve scrolled; the brass frames are a nod to the plaques of Benin. It’s inspiration, not imitation — the real thing belongs to the people who still make it.",
} as const;

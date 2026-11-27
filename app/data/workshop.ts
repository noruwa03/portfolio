/**
 * What the live preview feeds the starter template's merge tags (app/data/starter-template.json).
 *
 * The visitor only ever types the first name; everything else is a fixed sample. Names are written the way the
 * editor writes them into a template: bare (`{{ order_number }}`), and the renderer picks the group by where the
 * tag sits: `text` for visible copy, `url` for links.
 */
export const workshopData = {
  /** The box under the editor starts with this. */
  defaultName: "Osaze",
  /** Used while that box is empty, so the greeting never reads "Hi , we roasted…". */
  nameFallback: "there",
  /** `{{ order_number }}`, `{{ roast_date }}` and `{{ confirmation_code }}` in the copy. */
  text: {
    order_number: "HC-1042",
    roast_date: "Monday",
    confirmation_code: "harm-4821",
  },
  /** `{{ track_url }}` on the button (and `{{ order_number }}` if a visitor puts it in a link). */
  url: {
    track_url: "https://example.com/track/HC-1042",
    order_number: "HC-1042",
  },
} as const;

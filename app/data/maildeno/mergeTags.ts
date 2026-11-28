/**
 * Every merge tag the live preview can fill, one entry per tag, plus the small helpers that turn what a visitor
 * typed into the `mergeTags` object the renderer expects.
 *
 * Where the tags come from:
 *  - "editor"   the nine tags the Maildeno editor already offers under "Common tags".
 *  - "template" the four tags the Harmattan starter template defines on top of those (registered with the editor so
 *               its picker offers them too).
 *  - "extra"    more tags this site registers so there is something to try: drop one into the editor and the
 *               matching field in the preview takes effect.
 *
 * Add a tag by adding a line to `MERGE_TAGS`. Nothing else needs to change: the form, the editor's picker and the
 * renderer input all read this list.
 */
import type { MergeTags } from "@maildeno/renderer";

export type TagKind = "text" | "url";
export type TagSource = "editor" | "template" | "extra";
export type TagGroup = "customer" | "order" | "delivery" | "links";

export interface MergeTagField {
  key: string;
  label: string;
  group: TagGroup;
  /** `url` values are substituted into links (and URL-encoded by the renderer); `text` values into visible copy. */
  kind: TagKind;
  /** What the field starts with. */
  sample: string;
  source: TagSource;
  /** Shown when the field is emptied, so "Hi , we roasted…" never happens. Without one, an empty field stays empty. */
  fallback?: string;
  placeholder?: string;
}

export const TAG_GROUPS: { id: TagGroup; label: string }[] = [
  { id: "customer", label: "Customer" },
  { id: "order", label: "Order" },
  { id: "delivery", label: "Delivery" },
  { id: "links", label: "Links" },
];

export const MERGE_TAGS: MergeTagField[] = [
  // Customer
  { key: "first_name", label: "First name", group: "customer", kind: "text", sample: "Osaze", source: "editor", fallback: "there", placeholder: "Type your name" },
  { key: "last_name", label: "Last name", group: "customer", kind: "text", sample: "Aigbe", source: "editor" },
  { key: "email", label: "Email", group: "customer", kind: "text", sample: "osaze@example.com", source: "editor" },
  { key: "company", label: "Company", group: "customer", kind: "text", sample: "Harmattan Coffee Co.", source: "editor" },

  // Order
  { key: "order_number", label: "Order number", group: "order", kind: "text", sample: "HC-1042", source: "template" },
  { key: "order_id", label: "Order ID", group: "order", kind: "text", sample: "HC-1042", source: "editor" },
  { key: "confirmation_code", label: "Confirmation code", group: "order", kind: "text", sample: "harm-4821", source: "template" },
  { key: "product_name", label: "Product", group: "order", kind: "text", sample: "Harmattan Blend, 250 g", source: "editor" },
  { key: "order_total", label: "Order total", group: "order", kind: "text", sample: "₦18,500", source: "extra" },
  { key: "roast_date", label: "Roast date", group: "order", kind: "text", sample: "Monday", source: "template" },

  // Delivery
  { key: "courier", label: "Courier", group: "delivery", kind: "text", sample: "Swift Courier", source: "extra" },
  { key: "tracking_number", label: "Tracking number", group: "delivery", kind: "text", sample: "NG-7741-2290", source: "extra" },
  { key: "delivery_date", label: "Delivery date", group: "delivery", kind: "text", sample: "Thursday", source: "extra" },
  { key: "shipping_city", label: "Delivery city", group: "delivery", kind: "text", sample: "Benin City", source: "extra" },

  // Links
  { key: "track_url", label: "Tracking link", group: "links", kind: "url", sample: "https://example.com/track/HC-1042", source: "template" },
  { key: "confirmation_url", label: "Confirmation link", group: "links", kind: "url", sample: "https://example.com/confirm/harm-4821", source: "editor" },
  { key: "promo_link", label: "Promo link", group: "links", kind: "url", sample: "https://example.com/offer/harmattan-2", source: "editor" },
  { key: "unsubscribe_link", label: "Unsubscribe link", group: "links", kind: "url", sample: "https://example.com/unsubscribe", source: "editor" },
];

const byKey = new Map(MERGE_TAGS.map((f) => [f.key, f]));

/** The tags the editor does not know on its own: handed to `registerMergeTags` so its "Common tags" picker lists them. */
export const REGISTERED_TAGS = MERGE_TAGS.filter((f) => f.source !== "editor").map((f) => ({ key: f.key }));

/** How long to wait after the last keystroke before the renderer is called. */
export const TYPING_DEBOUNCE_MS = 450;

export const MAX_LENGTH: Record<TagKind, number> = { text: 64, url: 200 };

/** The field for a tag: a known one, or a plain text field for a tag a visitor typed into the editor themselves. */
export function fieldFor(key: string): MergeTagField {
  return (
    byKey.get(key) ?? {
      key,
      label: key.replace(/[_.-]+/g, " ").replace(/^./, (c) => c.toUpperCase()),
      group: "order",
      kind: "text",
      sample: "",
      source: "extra",
      placeholder: `A value for {{ ${key} }}`,
    }
  );
}

export function defaultValues(): Record<string, string> {
  return Object.fromEntries(MERGE_TAGS.map((f) => [f.key, f.sample]));
}

const TAG_RE = /\{\{\s*([A-Za-z_][\w.-]*)\s*\}\}/g;

/** The tags a template uses, in the order they first appear. Works on the template object or its JSON text. */
export function tagsInTemplate(template: unknown): string[] {
  if (!template) return [];
  const text = typeof template === "string" ? template : JSON.stringify(template);
  return [...new Set([...text.matchAll(TAG_RE)].map((m) => m[1]!))];
}

/**
 * What the renderer gets. The same values go into all three groups, because the renderer picks the group from where a
 * tag sits in the template (visible copy, a link, or an attribute) and a visitor can put any tag anywhere. Unused keys
 * are ignored. An emptied field falls back to its `fallback`; an emptied link falls back to its sample, so a button
 * never ends up with no address.
 */
export function toMergeTags(values: Record<string, string>, extraKeys: readonly string[] = []): MergeTags {
  const keys = new Set([...MERGE_TAGS.map((f) => f.key), ...extraKeys]);
  const out: Record<string, string> = {};
  for (const key of keys) {
    const field = fieldFor(key);
    const typed = (values[key] ?? "").trim();
    out[key] = typed || field.fallback || (field.kind === "url" ? field.sample : "");
  }
  return { text: { ...out }, url: { ...out }, attr: { ...out } };
}

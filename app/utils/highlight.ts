/**
 * Tiny, dependency-free syntax highlighter for the output viewer.
 * Handles the three things Maildeno emits (HTML/MJML, React Email TSX) plus JSON.
 * Input is escaped first, so the returned string is safe to bind with v-html.
 */
export type Lang = "html" | "mjml" | "tsx" | "json";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const span = (cls: string, s: string) => `<span class="${cls}">${esc(s)}</span>`;

const MARKUP = new RegExp(
  [
    String.raw`(<!--[\s\S]*?-->)`, //                      1 comment
    String.raw`(<\/?[A-Za-z][\w:.-]*)`, //                2 tag open
    String.raw`(\/?>)`, //                                3 tag close
    String.raw`("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')`, // 4 string
    String.raw`(\b(?:import|export|from|default|function|return|const|let|type|as)\b)`, // 5 keyword
    String.raw`([A-Za-z_:][\w:.-]*)(?=\s*=)`, //          6 attribute name
    String.raw`(\`(?:[^\`\\]|\\.)*\`)`, //                7 template literal
  ].join("|"),
  "g",
);

const JSON_RE = /("(?:[^"\\\n]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

export function highlight(code: string, lang: Lang): string {
  let out = "";
  let last = 0;

  if (lang === "json") {
    for (const m of code.matchAll(JSON_RE)) {
      const i = m.index ?? 0;
      out += esc(code.slice(last, i));
      if (m[1] !== undefined) {
        out += m[2] ? span("tok-attr", m[1]) + span("tok-punc", m[2]) : span("tok-str", m[1]);
      } else if (m[3] !== undefined) out += span("tok-kw", m[3]);
      else out += span("tok-num", m[4]!);
      last = i + m[0].length;
    }
    return out + esc(code.slice(last));
  }

  for (const m of code.matchAll(MARKUP)) {
    const i = m.index ?? 0;
    out += esc(code.slice(last, i));
    if (m[1]) out += span("tok-com", m[1]);
    else if (m[2]) out += span("tok-tag", m[2]);
    else if (m[3]) out += span("tok-tag", m[3]);
    else if (m[4]) out += span("tok-str", m[4]);
    else if (m[5]) out += span("tok-kw", m[5]);
    else if (m[6]) out += span("tok-attr", m[6]);
    else if (m[7]) out += span("tok-str", m[7]);
    last = i + m[0].length;
  }
  return out + esc(code.slice(last));
}

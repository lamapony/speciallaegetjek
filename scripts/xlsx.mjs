// Minimal, dependency-light reader for the plain data sheets in Sundhedsdatastyrelsen's Excel files.
// Reads shared strings and cell values only (no formulas, no styles). Uses fflate to unzip.
import { strFromU8, unzipSync } from "fflate";

const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

const textOf = (xml) => decode([...xml.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));

/** Returns { sheetNames: string[], rows(name): Array<Record<string, string|null>> } keyed by column letter. */
export function readWorkbook(buffer) {
  const files = unzipSync(new Uint8Array(buffer));
  const read = (p) => {
    const f = files[p];
    if (!f) throw new Error(`xlsx: missing part ${p}`);
    return strFromU8(f);
  };
  const shared = files["xl/sharedStrings.xml"]
    ? [...read("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]))
    : [];
  const rels = Object.fromEntries(
    [...read("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\b([^>]*)\/?>/g)].map((m) => {
      const id = /\bId="([^"]+)"/.exec(m[1])?.[1];
      const target = /\bTarget="([^"]+)"/.exec(m[1])?.[1];
      return [id, target];
    }),
  );
  const sheets = [...read("xl/workbook.xml").matchAll(/<sheet\b([^>]*)\/?>/g)].map((m) => ({
    name: decode(/\bname="([^"]+)"/.exec(m[1])?.[1] ?? ""),
    target: rels[/\br:id="([^"]+)"/.exec(m[1])?.[1]],
  }));

  function rows(name) {
    const sheet = sheets.find((s) => s.name.trim() === name.trim());
    if (!sheet) throw new Error(`xlsx: sheet "${name}" not found (have: ${sheets.map((s) => s.name).join(", ")})`);
    const xml = read(`xl/${sheet.target.replace(/^\/?xl\//, "")}`);
    const out = [];
    for (const r of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const row = {};
      for (const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1];
        const inner = c[2] ?? "";
        const col = /\br="([A-Z]+)\d+"/.exec(attrs)?.[1];
        if (!col) continue;
        const type = /\bt="(\w+)"/.exec(attrs)?.[1] ?? "n";
        const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
        let value = null;
        if (type === "s" && v !== undefined) value = shared[Number(v)];
        else if (type === "inlineStr") value = textOf(inner);
        else if (v !== undefined) value = decode(v);
        row[col] = value;
      }
      out.push(row);
    }
    return out;
  }

  /**
   * The text in the workbook's drawings (text boxes), one paragraph per line. Sundhedsdatastyrelsen writes the
   * "Dokumentation" and "Vejledning" sheets as text boxes, not cells, so this is where the definitions are.
   */
  function drawingText() {
    return Object.keys(files)
      .filter((p) => /^xl\/drawings\/drawing\d+\.xml$/.test(p))
      .sort((a, b) => Number(/(\d+)\.xml$/.exec(a)[1]) - Number(/(\d+)\.xml$/.exec(b)[1]))
      .flatMap((p) => [...read(p).matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)].map((m) => decode([...m[1].matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((t) => t[1]).join(""))))
      .join("\n");
  }

  return { sheetNames: sheets.map((s) => s.name), rows, drawingText };
}

/**
 * Builds the installable Seelen UI widget file and the preview Study Hub
 * shows in its settings.
 *
 *   npm run bundle            (from desktop/Seelen-StudyHub)
 *
 * Output, all in ../../public/seelen/ so the Study Hub app can offer them:
 *   studyhub-widget.yml   one file to copy into Seelen's widgets folder
 *   widget.js / .css      the same code for the in-app preview
 *   preview.html          preview page (no Seelen API, data via postMessage)
 *   version.json          version + source hash, used by tests and the app
 *
 * The bundle is metadata.yml with every `!include` replaced by the file
 * content as a YAML literal block. Seelen reads `html`, `js` and `css` as
 * plain strings (see Widget in @seelen-ui/lib), so this is the same widget
 * `!include` would load.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const out = resolve(root, "../../public/seelen");
const read = (file) => readFileSync(join(root, file), "utf8").replace(/\r\n/g, "\n");

const pkg = JSON.parse(read("package.json"));
const metadata = read("metadata.yml");

/** Every file the widget is built from; tests/seelenWidget.test.js hashes the same list. */
export const SOURCES = ["index.html", "index.js", "index.css", "metadata.yml", "package.json", "src/state.js", "src/placement.js", "src/content.js", "src/link.js", "src/foreground.js"];

/** Hash of the widget sources, so a stale public/seelen bundle is caught. */
export function sourceHash() {
  const hash = createHash("sha256");
  for (const file of SOURCES) {
    hash.update(file + "\n" + read(file) + "\n");
  }
  return hash.digest("hex").slice(0, 16);
}

function block(content) {
  const body = content.replace(/\s+$/, "").split("\n").map((line) => (line ? "  " + line : "")).join("\n");
  return "|2-\n" + body;
}

const included = {};
const bundled = metadata
  .replace(/^(\w+):\s*!include\s+(\S+)\s*$/gm, (_, key, file) => {
    included[key] = read(file).replace(/\s+$/, "");
    return key + ": " + block(included[key]);
  })
  .replace(/^metadata:\n/m, `metadata:\n  extras:\n    version: "${pkg.version}"\n`);

const hash = sourceHash();
const header = `# Study Hub widget for Seelen UI, version ${pkg.version} (${hash}).
# Install: copy this file into %APPDATA%\\com.seelen.seelen-ui\\widgets\\
# then restart Seelen UI and enable "Study Hub" under Settings > Widgets.
`;
const yml = header + bundled;

// Round-trip check: the bundle must parse back to exactly the sources.
const parsed = parse(yml);
for (const key of ["html", "js", "css"]) {
  if (parsed[key] !== included[key]) throw new Error(`bundle: ${key} does not round-trip`);
}
if (parsed.id !== "@eliasaslan/studyhub-card") throw new Error("bundle: unexpected id");
if (parsed.metadata?.extras?.version !== pkg.version) throw new Error("bundle: version missing");

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "studyhub-widget.yml"), yml);
writeFileSync(join(out, "widget.js"), read("dist/index.js"));
writeFileSync(join(out, "widget.css"), read("dist/index.css"));
writeFileSync(
  join(out, "preview.html"),
  `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="color-scheme" content="light dark" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Study Hub Widget</title>
<link rel="stylesheet" href="widget.css" />
<style>html,body{background:transparent}</style>
</head>
<body>
${read("index.html")}
<script type="module" src="widget.js"></script>
</body>
</html>
`,
);
writeFileSync(join(out, "version.json"), JSON.stringify({ version: pkg.version, hash }, null, 2) + "\n");
console.log(`Seelen widget ${pkg.version} (${hash}) written to public/seelen/`);

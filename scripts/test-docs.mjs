import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import MarkdownIt from "markdown-it";
import GithubSlugger from "github-slugger";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "docs");
const manifest = JSON.parse(readFileSync(path.join(source, "manifest.json"), "utf8"));
const files = Object.keys(manifest.files);
const parser = new MarkdownIt();
function checkLinks(pages) {
  const parsed = new Map([...pages].map(([name, text]) => [name, parser.parse(text, {})]));
  const anchors = new Map();
  for (const [name, tokens] of parsed) {
    const slugger = new GithubSlugger();
    const ids = new Set();
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type === "heading_open") {
        const text = tokens[i + 1].children
          .filter((t) => ["text", "code_inline", "image"].includes(t.type))
          .map((t) => t.content).join("");
        ids.add(slugger.slug(text));
      }
    }
    anchors.set(name, ids);
  }
  for (const [name, tokens] of parsed) {
    for (const token of tokens.flatMap((t) => t.children ?? [])) {
      if (token.type !== "link_open") continue;
      const href = token.attrGet("href");
      if (/^[a-z][a-z\d+.-]*:/i.test(href)) continue;
      const url = new URL(href, `https://snapshot.local/${name}`);
      const target = decodeURIComponent(url.pathname.slice(1));
      assert(pages.has(target), `Missing local page: ${name} -> ${href}`);
      assert(!url.hash || anchors.get(target).has(decodeURIComponent(url.hash.slice(1))),
        `Missing local anchor: ${name} -> ${href}`);
    }
  }
}
// These independent fixtures prove the installed-artifact validator rejects broken links.
assert.throws(() => checkLinks(new Map([["index.md", "[Missing](missing.md)"]])), /Missing local page/);
assert.throws(() => checkLinks(new Map([["index.md", "# Title\n\n[Missing](#absent)"]])), /Missing local anchor/);
checkLinks(new Map([["index.md", "# Title\n\n# Title\n\n[Good](#title-1)\n\n`[Not a link](missing.md)`"]]));
for (const required of ["index.md", "quickstart.md", "security.md", "protocol-spec.md", "fastapi.md", "nextjs.md"]) {
  assert(files.includes(required), `Missing ${required}`);
}
function check(dir) {
  const names = readdirSync(dir, { recursive: true }).filter((name) => name.endsWith(".md")).sort();
  assert.deepEqual(names, [...files].sort(), "Packaged documentation inventory differs");
  assert.deepEqual(JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8")), manifest);
  for (const name of files) {
    const hash = createHash("sha256").update(readFileSync(path.join(dir, name))).digest("hex");
    assert.equal(hash, manifest.files[name], `Documentation changed: ${name}`);
  }
  checkLinks(new Map(files.map((name) => [name, readFileSync(path.join(dir, name), "utf8")])));
}
check(source);
const tmp = mkdtempSync(path.join(os.tmpdir(), "agentonboard-docs-"));
try {
  const packed = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", tmp], {
    cwd: root, encoding: "utf8",
  }));
  const install = path.join(tmp, "consumer");
  mkdirSync(install);
  // Reuse the already-installed runtime dependency; a cold npm cache must also work offline.
  const jose = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", tmp], {
    cwd: realpathSync(path.join(root, "node_modules/jose")), encoding: "utf8",
  }));
  writeFileSync(path.join(install, "package.json"), JSON.stringify({
    private: true, dependencies: { jose: `file:${path.join(tmp, jose[0].filename)}` },
  }));
  execFileSync("npm", [
    "install", "--offline", "--ignore-scripts", "--omit=optional", "--no-audit", "--no-fund",
    "--package-lock=false",
    path.join(tmp, packed[0].filename),
  ], { cwd: install, stdio: "pipe", env: { ...process.env, npm_config_registry: "http://127.0.0.1:9" } });
  check(path.join(install, "node_modules/@agentonboard/sdk/docs"));
  console.log(`Verified ${files.length} documentation files in installed npm tarball.`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

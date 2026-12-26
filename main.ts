import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const raw = readFileSync(source, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must contain 1 to 4 posts");
}
for (const post of data.posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    throw new Error(`Invalid post URL: ${post}`);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  throw new Error("POSTS.json contains duplicate posts");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let targetDir = outDir;
try {
  mkdirSync(targetDir, { recursive: true });
} catch {
  targetDir = join(here, "out");
  mkdirSync(targetDir, { recursive: true });
}
if (!existsSync(targetDir)) {
  targetDir = join(here, "out");
  mkdirSync(targetDir, { recursive: true });
}

const destination = join(targetDir, "POSTS.json");
copyFileSync(source, destination);
const copied = readFileSync(destination);
if (!copied.equals(Buffer.from(raw, "utf8"))) {
  throw new Error("Copied POSTS.json does not match the source byte-for-byte");
}
console.log(`Wrote ${data.posts.length} posts to ${destination}`);

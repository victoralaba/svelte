#!/usr/bin/env node
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, basename } from "node:path";

const HOST = process.env.INDEXNOW_HOST || "example.com";
const DEFAULT_KEY = process.env.INDEXNOW_KEY_FALLBACK || "";

function getKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
  const keyFile = resolve(`static/${DEFAULT_KEY}.txt`);
  if (existsSync(keyFile)) {
    return readFileSync(keyFile, "utf8").trim() || DEFAULT_KEY;
  }
  return DEFAULT_KEY;
}

export async function submitUrls(urls, { host = HOST, key = getKey() } = {}) {
  const keyLocation = `https://${host}/${key}.txt`;
  const payload = {
    host,
    key,
    keyLocation,
    urlList: Array.from(new Set(urls)),
  };

  console.log(`Submitting ${payload.urlList.length} URL(s) to IndexNow for host ${host}...`);
  for (const u of payload.urlList) {
    console.log(` - ${u}`);
  }

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });

    const text = await res.text().catch(() => "");
    if (res.status === 200 || res.status === 202) {
      console.log(`✓ IndexNow successfully acknowledged submission (${res.status}).`);
      return { ok: true, status: res.status };
    } else {
      console.error(`✗ IndexNow returned status ${res.status}: ${text || "Unknown error"}`);
      return { ok: false, status: res.status, error: text };
    }
  } catch (err) {
    console.error(`✗ Connection to IndexNow failed:`, err);
    return { ok: false, status: 500, error: err.message };
  }
}

// When run directly as a script
if (process.argv[1]?.endsWith("indexnow.mjs")) {
  const args = process.argv.slice(2);
  let targetUrls;

  if (args.length > 0) {
    targetUrls = args.map((arg) => {
      if (arg.startsWith("http://") || arg.startsWith("https://")) return arg;
      const slug = arg.replace(/^\/blogs?\/?/, "").replace(/\.(svx|md)$/, "");
      return `https://${HOST}/blogs/${slug}`;
    });
    targetUrls.push(`https://${HOST}/blogs`);
  } else {
    // Discover all published svx/md files in src/lib/blogs
    const blogsDir = resolve("src/lib/blogs");
    const files = readdirSync(blogsDir).filter((f) => f.endsWith(".svx") || f.endsWith(".md"));
    const slugs = files.map((f) => basename(f).replace(/\.(svx|md)$/, ""));

    targetUrls = [`https://${HOST}/blogs`, ...slugs.map((s) => `https://${HOST}/blogs/${s}`)];
  }

  submitUrls(targetUrls).then((result) => {
    if (!result.ok) process.exit(1);
  });
}

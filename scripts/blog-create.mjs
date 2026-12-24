#!/usr/bin/env node
import { writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { submitUrls } from "./indexnow.mjs";

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: pnpm blog:create "Article Title" [optional-slug] [--skip-indexnow]');
  process.exit(1);
}

const skipIndexNow = args.includes("--skip-indexnow");
const nonFlagArgs = args.filter((a) => !a.startsWith("--"));
const rawTitle = nonFlagArgs[0];
const slug = nonFlagArgs[1] ? slugify(nonFlagArgs[1]) : slugify(rawTitle);

if (!slug) {
  console.error("Error: Could not generate a valid slug from provided title.");
  process.exit(1);
}

const targetPath = resolve(`src/lib/blogs/${slug}.svx`);
if (existsSync(targetPath)) {
  console.error(`Error: Blog file already exists at ${targetPath}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);

const template = `---
title: '${rawTitle.replace(/'/g, "\\'")}'
description: 'One sentence that summarises the post for search results.'
date: '${today}'
author: 'Your Team'
tags:
  - Announcement
readingTime: 3
---

Write your opening here.

## Section heading

Link to your key pages with descriptive anchor text, e.g. [browse the catalogue](/shop).
`;

writeFileSync(targetPath, template, "utf8");
console.log(`✓ Created new blog post at ${targetPath}`);

const HOST = process.env.INDEXNOW_HOST || "example.com";
const blogUrl = `https://${HOST}/blogs/${slug}`;
const listingUrl = `https://${HOST}/blogs`;

if (!skipIndexNow) {
  console.log(`\nSubmitting newly created blog post to IndexNow...`);
  submitUrls([blogUrl, listingUrl])
    .then((res) => {
      if (res.ok) {
        console.log(`✓ Blog URL successfully registered with IndexNow for rapid search indexing.`);
      } else {
        console.log(
          `Notice: IndexNow returned status ${res.status}. Submission will also be handled on deploy.`
        );
      }
    })
    .catch((err) => {
      console.log(`Notice: IndexNow submission skipped: ${err.message}`);
    });
}

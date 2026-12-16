#!/usr/bin/env node
/**
 * Image optimization pipeline.
 *
 * 1. Moves every raw source image (png/jpg/jpeg/tif/tiff/gif) found under
 *    public/images/ into _raw-images/ (same sub-path), so the originals are
 *    kept as a backup but never deployed.
 * 2. Classifies each source in _raw-images/ as hero | icon | showcase.
 * 3. Writes responsive AVIF + WebP variants next to where the original lived:
 *    public/images/<dir>/<name>-<width>.(avif|webp)
 * 4. Writes the typed manifest src/lib/image-manifest.ts.
 * 5. Prints a before/after size table.
 *
 * Usage:  npm run optimize:images            (skips sources whose outputs are up to date)
 *         npm run optimize:images -- --force (regenerates everything)
 */
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const PUBLIC_IMAGES = path.join(ROOT, "public", "images");
const RAW_DIR = path.join(ROOT, "_raw-images");
const MANIFEST = path.join(ROOT, "src", "lib", "image-manifest.ts");
const RAW_EXT = new Set([".png", ".jpg", ".jpeg", ".tif", ".tiff", ".gif"]);
const FORCE = process.argv.includes("--force");

/** Category rules. `webpTargetKB` is a ceiling: WebP quality steps down until each file fits (floor: minQuality). */
const PROFILES = {
  hero: {
    widths: [2560, 1920, 1280, 768],
    avif: { quality: 75 },
    webp: { quality: 80 },
    webpTargetKB: 400,
  },
  icon: {
    widths: [512, 256],
    avif: { quality: 80 },
    webp: { quality: 85, alphaQuality: 100 },
    webpTargetKB: 50,
  },
  showcase: {
    widths: [1600, 1024, 640],
    avif: { quality: 80 },
    webp: { quality: 82 },
    webpTargetKB: 250,
  },
};
const MIN_WEBP_QUALITY = 50;

// ---------------------------------------------------------------------------

async function walk(dir) {
  if (!existsSync(dir)) return [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => {
      const p = path.join(dir, e.name);
      return e.isDirectory() ? walk(p) : [p];
    }),
  );
  return nested.flat();
}

const isRaw = (p) => RAW_EXT.has(path.extname(p).toLowerCase());
const toPosix = (p) => p.split(path.sep).join("/");
const kb = (bytes) => bytes / 1024;
const fmt = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${kb(bytes).toFixed(0)} KB`;

/** Step 1: move raw files out of public/ into _raw-images/. */
async function backupRawSources() {
  const raws = (await walk(PUBLIC_IMAGES)).filter(isRaw);
  for (const file of raws) {
    const rel = path.relative(PUBLIC_IMAGES, file);
    const dest = path.join(RAW_DIR, rel);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(file, dest);
    await fs.unlink(file);
    console.log(`  backed up  public/images/${toPosix(rel)}  ->  _raw-images/${toPosix(rel)}`);
  }
  return raws.length;
}

/** Step 2: classify a source image. */
async function classify(file, meta) {
  const name = path.basename(file).toLowerCase();
  const rel = toPosix(path.relative(RAW_DIR, file));
  const { width, height } = meta;
  const square = Math.abs(width / height - 1) < 0.05;
  const isPng = meta.format === "png";
  let transparent = false;
  if (meta.hasAlpha) transparent = !(await sharp(file).stats()).isOpaque;

  // Order matters: anything named "hero" first (the hero cutout has alpha),
  // then transparent/square icons (the 3D icons are 2048px wide),
  // then anything in a projects folder, then other wide banners.
  if (name.includes("hero")) return { category: "hero", transparent };
  if (transparent || (isPng && square)) return { category: "icon", transparent };
  if (rel.startsWith("projects/")) return { category: "showcase", transparent };
  if (name.includes("hero") || width > 2000) return { category: "hero", transparent };
  return { category: "showcase", transparent };
}

/** Encode WebP, stepping quality down until under the KB target. */
async function encodeWebp(pipeline, opts, targetKB) {
  let quality = opts.quality;
  let buf = await pipeline.clone().webp({ ...opts, quality, effort: 6 }).toBuffer();
  while (kb(buf.length) > targetKB && quality > MIN_WEBP_QUALITY) {
    quality = Math.max(MIN_WEBP_QUALITY, quality - 5);
    buf = await pipeline.clone().webp({ ...opts, quality, effort: 6 }).toBuffer();
  }
  return { buf, quality };
}

async function processImage(file) {
  const meta = await sharp(file).metadata();
  const { category, transparent } = await classify(file, meta);
  const profile = PROFILES[category];

  const rel = path.relative(RAW_DIR, file);
  const relDir = path.dirname(rel);
  const base = path.basename(rel, path.extname(rel));
  const key = toPosix(path.join(relDir, base));
  const outDir = path.join(PUBLIC_IMAGES, relDir);
  const urlDir = `/images/${toPosix(relDir) === "." ? "" : `${toPosix(relDir)}/`}`;
  await fs.mkdir(outDir, { recursive: true });

  // Never upscale: keep widths <= source width. If any profile width was dropped
  // because the source is smaller, add the source's own width so large screens
  // still get every pixel the original has.
  let widths = profile.widths.filter((w) => w <= meta.width);
  if (widths.length < profile.widths.length && !widths.includes(meta.width)) widths.push(meta.width);
  widths.sort((a, b) => b - a);

  const srcStat = await fs.stat(file);
  const variants = [];
  const warnings = [];

  for (const w of widths) {
    const h = Math.round((meta.height * w) / meta.width);
    const avifPath = path.join(outDir, `${base}-${w}.avif`);
    const webpPath = path.join(outDir, `${base}-${w}.webp`);

    const fresh =
      !FORCE &&
      existsSync(avifPath) &&
      existsSync(webpPath) &&
      (await fs.stat(avifPath)).mtimeMs > srcStat.mtimeMs &&
      (await fs.stat(webpPath)).mtimeMs > srcStat.mtimeMs;

    if (!fresh) {
      const pipeline = sharp(file).rotate().resize({ width: w, withoutEnlargement: true });
      const avifOpts = { ...profile.avif, effort: 6 };
      // sharp's AVIF encoder has no separate alphaQuality option (alpha follows `quality`);
      // full-res chroma keeps neon edges and glows clean on icons.
      if (category === "icon") avifOpts.chromaSubsampling = "4:4:4";
      await pipeline.clone().avif(avifOpts).toFile(avifPath);
      const { buf, quality } = await encodeWebp(pipeline, profile.webp, profile.webpTargetKB);
      await fs.writeFile(webpPath, buf);
      if (kb(buf.length) > profile.webpTargetKB) {
        warnings.push(`${base}-${w}.webp is ${fmt(buf.length)} (target < ${profile.webpTargetKB} KB, floor q${quality})`);
      }
    }

    variants.push({
      width: w,
      height: h,
      avif: `${urlDir}${base}-${w}.avif`,
      webp: `${urlDir}${base}-${w}.webp`,
      avifBytes: (await fs.stat(avifPath)).size,
      webpBytes: (await fs.stat(webpPath)).size,
    });
  }

  const largest = variants[0];
  // Fallback <img src>: a mid-size WebP (universally supported in evergreen browsers).
  const fallback = variants[Math.floor((variants.length - 1) / 2)];

  return {
    key,
    category,
    transparent,
    originalBytes: srcStat.size,
    originalWidth: meta.width,
    originalHeight: meta.height,
    entry: {
      src: fallback.webp,
      width: largest.width,
      height: largest.height,
      avifSrcSet: [...variants].reverse().map((v) => `${v.avif} ${v.width}w`).join(", "),
      webpSrcSet: [...variants].reverse().map((v) => `${v.webp} ${v.width}w`).join(", "),
      category,
      hasAlpha: transparent,
    },
    variants,
    warnings,
  };
}

/** Remove generated variants whose source no longer exists. */
async function pruneOrphans(keys) {
  const generated = (await walk(PUBLIC_IMAGES)).filter((p) => /-\d+\.(avif|webp)$/.test(p));
  let removed = 0;
  for (const p of generated) {
    const rel = toPosix(path.relative(PUBLIC_IMAGES, p)).replace(/-\d+\.(avif|webp)$/, "");
    if (!keys.has(rel)) {
      await fs.unlink(p);
      removed++;
    }
  }
  return removed;
}

async function writeManifest(results) {
  const sorted = [...results].sort((a, b) => a.key.localeCompare(b.key));
  const body = sorted
    .map((r) => `  ${JSON.stringify(r.key)}: ${JSON.stringify(r.entry, null, 2).replace(/\n/g, "\n  ")},`)
    .join("\n");
  const ts = `// AUTO-GENERATED by scripts/optimize-images.mjs. Do not edit by hand.
// Run \`npm run optimize:images\` to regenerate.

export type ImageCategory = "hero" | "icon" | "showcase";

export interface ImageManifestEntry {
  /** Fallback <img> src (mid-size WebP). */
  src: string;
  /** Intrinsic width of the largest generated variant. */
  width: number;
  /** Intrinsic height of the largest generated variant. */
  height: number;
  avifSrcSet: string;
  webpSrcSet: string;
  category: ImageCategory;
  hasAlpha: boolean;
}

export const imageManifest = {
${body}
} as const satisfies Record<string, ImageManifestEntry>;

export type ImageKey = keyof typeof imageManifest;
`;
  await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
  await fs.writeFile(MANIFEST, ts);
}

function printTable(results) {
  const rows = results
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((r) => {
      const avif = r.variants.reduce((s, v) => s + v.avifBytes, 0);
      const webp = r.variants.reduce((s, v) => s + v.webpBytes, 0);
      const largestServed = Math.max(r.variants[0].avifBytes, r.variants[0].webpBytes);
      return {
        Image: r.key,
        Category: r.category,
        "Original": `${fmt(r.originalBytes)} (${r.originalWidth}x${r.originalHeight})`,
        Widths: r.variants.map((v) => v.width).join("/"),
        "AVIF total": fmt(avif),
        "WebP total": fmt(webp),
        "Largest served": fmt(largestServed),
        Saved: `${(100 - (largestServed / r.originalBytes) * 100).toFixed(1)}%`,
        _orig: r.originalBytes,
        _out: avif + webp,
        _served: largestServed,
      };
    });

  console.log("\nBefore / after:");
  console.table(rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !k.startsWith("_")))));

  const before = rows.reduce((s, r) => s + r._orig, 0);
  const after = rows.reduce((s, r) => s + r._out, 0);
  const served = rows.reduce((s, r) => s + r._served, 0);
  const mb = (b) => (b / 1024 / 1024).toFixed(2);
  console.log(`Originals (moved to _raw-images/):        ${mb(before)} MB`);
  console.log(`All generated AVIF + WebP in public/:     ${mb(after)} MB`);
  console.log(`Saved on deploy size:                     ${mb(before - after)} MB (${((1 - after / before) * 100).toFixed(1)}%)`);
  console.log(`Worst-case bytes per page view (largest variant of every image): ${mb(served)} MB vs ${mb(before)} MB`);
}

async function main() {
  console.log("Optimizing images...\n");
  const moved = await backupRawSources();
  if (moved === 0) console.log("  no new raw images in public/images/");

  const sources = (await walk(RAW_DIR)).filter(isRaw);
  if (sources.length === 0) {
    console.log("No source images in _raw-images/. Nothing to do.");
    return;
  }

  const results = [];
  for (const file of sources) {
    const r = await processImage(file);
    console.log(`  ${r.category.padEnd(8)} ${r.key}  [${r.variants.map((v) => v.width).join(", ")}]${r.transparent ? "  (alpha)" : ""}`);
    results.push(r);
  }

  const removed = await pruneOrphans(new Set(results.map((r) => r.key)));
  if (removed) console.log(`  removed ${removed} orphaned variant(s)`);

  await writeManifest(results);
  console.log(`\nManifest written: ${toPosix(path.relative(ROOT, MANIFEST))} (${results.length} images)`);

  printTable(results);

  const warnings = results.flatMap((r) => r.warnings);
  if (warnings.length) {
    console.log("\nSize targets not met:");
    for (const w of warnings) console.log(`  ! ${w}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

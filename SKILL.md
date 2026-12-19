---
name: my-image
description: Generate new images or edit existing images with nine sample PNGs in a 3×3 grid by default. Use for /my-image, Khmer lettering, logo or poster text corrections, and visual font, size and color comparisons with editable HyperFrames typography.
---

# My Image

Interpret natural language and slash options. Default to **one 3×3 preview grid of nine versions of the same image** plus nine full-resolution PNGs. Number tiles 1–9 from left to right, top to bottom. Show the grid inline and keep numbers off individual exports. Honor an explicit count, a single final export, or a request to refine a selected sample. Keep the source and previous versions intact.

- `/my-image generate sunrise over Angkor, title "សួស្តីកម្ពុជា"`
- `/my-image edit replace plaque text with "តុក្កតាខ្មែរ" --font Moul --size 82 --color "#ffcc44" --style raised`
- `/my-image pick 3 --color "#fffab0,#ff9900" --count 1`

## Prepare artwork

Inspect attachments and dimensions. For generation, use the built-in image generator to create the requested art with clean space for exact copy. For edits, preserve existing layout, unrelated lettering, crop and details. Reuse an available clean layer. Otherwise use image editing to remove obsolete letters and shadows while retaining texture, borders and neighboring details. When working from an editable HyperFrames composition, hide the old text layer and snapshot the clean base. Inspect at full resolution before typesetting.

For typography comparisons reuse one clean background. Keep the same artwork, framing and wording across the grid unless the user requests changes. For unlettered images vary only permitted treatments of the same source. When the user wants different scenes, generate or edit separate art variants, one per sample, and only add type where requested. Never add Khmer copy just because this skill supports it. Keep alpha when required, checking the exported file. The helper targets opaque stills. For transparent images composite a transparent text layer onto the original alpha-preserving PNG and verify the corners.

## Choose lettering

Use supplied Unicode verbatim unless asked to correct it. Ask for exact copy only when meaning or spelling is genuinely ambiguous. Preserve coeng, dependent vowels and marks. Shape whole runs with a local Khmer font. Avoid glyph-by-glyph drawing, tracking and arbitrary splits. Use separate layers for bilingual or multiple lines, measuring each line including marks. Check that adjacent characters and shadows remain distinguishable.

Offer choices when requested or infer from the brief. Resolve family names to local files in ~/Library/Fonts or use supplied files. Support comma-separated font choices or per-sample instructions by rendering each requested combination separately. Keep specified options fixed. Vary remaining choices across samples. If all typography is fixed, vary only permitted layout or artwork details. For fully constrained edits with no room for variation, provide one exact result and explain.

## Render

Use Node, ImageMagick, fc-query and the installed HyperFrames CLI. Run the helper from the user's project, with a fresh output directory. Use a clean upright PNG and a text box measured in source pixels, allowing extra margins for shadows.

```sh
node ~/.agents/skills/my-image/scripts/render.mjs \
  --base clean.png --text 'តុក្កតាខ្មែរ' --box 393,916,464,123 --out options
```

- `--box x,y,width,height` centers the ink in this rectangle. Default is the center 90% of width and 40% of height. Measure the actual target on each image.
- `--font "$HOME/Library/Fonts/Moul-Regular.ttf"` locks a font. Defaults cycle Moul, Koulen, Dangrek, Moul Pali, Khmer OS New Bold, Battambang Bold, Bassac, Content Bold and Khmer OS Moul. The script checks Khmer coverage. Locate a compatible installed file if a preset is missing.
- `--size 82` sets CSS pixels at source resolution. Omit for proportional auto-fit. Inspect fixed sizes for overflow and adjust the box or discuss a conflicting size.
- `--color '#ffcc44'` sets a solid fill. Use comma-separated six-digit hex stops for a vertical gradient. Resolve names to hex. `--style` accepts raised, outline, shadow or flat. Use flat for exact unshaded fills.
- `--count 9` controls sample count. `--gsap /absolute/path/gsap.min.js` overrides the global HyperFrames vendor path.

Each second of index.html holds one sample. The helper checks the composition and snapshots at half seconds. For complex designs adapt the editable composition, then run hyperframes check and snapshot again. For a pick, reuse that PNG directly or copy its exact settings from samples.json, including the auto-fit scale, before changing only requested properties. Metadata is a record, edits to it alone do not change HTML.

Inspect the comparison and full-resolution text crops for missing glyphs, clipping, leftover marks, contrast and unintended changes. Verify output dimensions and distinct samples. Deliver preview.jpg and links to the full sample PNGs with numbered font and color choices. Mention any inferred wording or reconstruction. Keep editable files local with their assets.

# NusaTerra Workbench

Review and redact Indonesian PDFs and images locally. Redakta Text suggests text spans. Redakta Vision suggests regions such as faces and signatures. Inspect every page before sharing. Automated detection can miss sensitive details.

- [Desktop editions and checksums](https://redakta.nusaterra.site/#download) for Windows x64, Apple silicon and Linux x64.
- All-in-One includes both models. Lite lets you import models locally or download them from Hugging Face. Linux users need Tesseract for OCR.
- The source and [Text model](https://huggingface.co/nusaterra/redakta-pdp-278m) use MIT. [Vision weights](https://huggingface.co/nusaterra/redakta-vision-9m) carry AGPL-3.0.
- The [text preprint](web/paper/redakta-uupdp-2026.pdf) reports 99.73% strict F1 on 150 matched documents and 99.56% on the full 750. Leakage rates were 0.00% and 0.03%. These are benchmark outcomes for v2.1. Always inspect the exported file.

## Repository Layout

- `crates/redakta-core/` — Pure Rust inference (`ort` + `tokenizers`), PDFium extraction, Tesseract TSV OCR, forensic pixel-burn, and `redakta-cli` binary.
- `crates/redakta-app/` — Pure Rust **GPUI** (`gpui-kit`) native desktop application (`Redakta`) wrapping `redakta-core`.
- `web/` — Release website deployed to `https://redakta.nusaterra.site` (Cloudflare Pages).
- `hf_card/` — Hugging Face Model Card for `nusaterra/redakta-pdp-278m`.
- `.github/workflows/release.yml` — Automated multi-OS release pipeline building bundled offline installers for Windows, macOS (ARM64), and Linux.

## Building Locally

```bash
# Build zero-Python Rust CLI
cargo build --release -p redakta-core

# Run on a digital or scanned PDF
./target/release/redakta-cli \
  input.pdf output_REDACTED.pdf ./resources/model \
  --ocr auto --min-score 0.50 --audit output_AUDIT.json
```

## Minimum Hardware Requirements

- **GPU:** None required (CPU-only)
- **RAM:** 2 GB minimum (4 GB recommended for desktop UI + scanned PDF OCR)
- **CPU:** Any 2–4 core 64-bit CPU (`x86_64` or `arm64`)
- **Disk:** ~1 GB free

## Authors & License

M. Dedi Irawan & Rivaldo Harviansyah (NusaTerra). Released under the **MIT License**.

## Website build

Run `node scripts/build-web.mjs --preview` and serve the printed directory on loopback. Check English and Indonesian, both editions, and the sample before publishing the Pages preview. On an approved release run the same command without `--preview` at the verified commit. Deploy only the output directory. This does not build or tag a native app.

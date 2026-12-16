// Interactive Hero GPUI Workbench Preview
(function () {
  let mode = "review";
  const armed = new Set(["0", "1", "2", "3", "4"]);
  const burnBtn = document.getElementById("wb-burn-btn");
  const inspCount = document.getElementById("insp-count");

  function sync() {
    if (!burnBtn || !inspCount) return;
    inspCount.textContent = armed.size + " / 5 selected";
    burnBtn.textContent =
      mode === "burned"
        ? "Edit selection"
        : "Preview (" + armed.size + ")";

    document.querySelectorAll(".pii-token").forEach((el) => {
      const id = el.dataset.id;
      const isOn = armed.has(id);
      el.dataset.original ??= el.textContent;
      el.textContent = mode === "burned" && isOn ? "[" + el.dataset.lbl + "]" : el.dataset.original;
      el.classList.toggle("review", mode === "review");
      el.classList.toggle("burned", mode === "burned");
      el.classList.toggle("armed", isOn);
      el.classList.toggle("off", !isOn);
    });

    document.querySelectorAll(".finding-row").forEach((row) => {
      row.setAttribute("aria-pressed", String(armed.has(row.dataset.id)));
      row.classList.toggle("off", !armed.has(row.dataset.id));
    });
  }

  if (burnBtn) burnBtn.addEventListener("click", () => {
    mode = mode === "burned" ? "review" : "burned";
    sync();
  });

  document.querySelectorAll(".finding-row").forEach((row) => {
    row.addEventListener("click", () => {
      const id = row.dataset.id;
      if (armed.has(id)) armed.delete(id);
      else armed.add(id);
      sync();
    });
  });

  sync();
})();

// Interactive Before / After comparison slider
const range = document.getElementById("compare-range");
const afterLayer = document.getElementById("compare-after");
const divider = document.getElementById("compare-divider");

function updateSplit(pct) {
  if (!afterLayer || !divider) return;
  afterLayer.style.clipPath = `inset(0 0 0 ${pct}%)`;
  divider.style.left = `${pct}%`;
}

if (range) {
  range.addEventListener("input", (e) => updateSplit(e.target.value));
  updateSplit(range.value);
}

// Switch between Digital PDF and Photocopied Scanned PDF proof
const PROOF_DATA = {
  digital: {
    before: "assets/digital-before.webp",
    after: "assets/digital-after.webp",
    title: "Surat Keterangan Verifikasi Bantuan (Digital PDF)",
    desc: "The passport number is covered but incorrectly labeled REKENING (bank account). Review both the placement and the label of each mark.",
  },
  scanned: {
    before: "assets/scanned-before.webp",
    after: "assets/scanned-after.webp",
    title: "Photocopied & Rubber-Stamped Scan (Zero Text Layer, OCR)",
    desc: "This example uses Indonesian Tesseract OCR before the text model marks personal details. Check blurry or skewed text carefully.",
  },
};

function activate(group, selected) {
  document.querySelectorAll(group).forEach(button => {
    button.classList.toggle("active", button === selected);
    button.setAttribute("aria-pressed", String(button === selected));
  });
}
activate("#proof-tabs button",document.querySelector("[data-proof=digital]"));
activate(".code-tab",document.querySelector("[data-tab=onnx]"));
document.querySelectorAll("#proof-tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.proof;
    const item = PROOF_DATA[key];
    if (!item) return;
    activate("#proof-tabs button",btn);
    document.getElementById("img-before").src = item.before;
    document.getElementById("img-after").src = item.after;
    document.getElementById("proof-title").textContent = item.title;
    document.getElementById("proof-desc").textContent = item.desc;
  });
});

// Developer Bench code tabs
const CODE_SNIPPETS = {
  onnx: `# Run Redakta Text with ONNX Runtime on CPU
# pip install onnxruntime tokenizers huggingface-hub numpy

import numpy as np, onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

model = hf_hub_download("nusaterra/redakta-pdp-278m", "onnx/model_int8.onnx")
tok_f = hf_hub_download("nusaterra/redakta-pdp-278m", "onnx/tokenizer.json")

tok = Tokenizer.from_file(tok_f)
sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])

enc = tok.encode("Nama: Siti Aminah, NIK: 3174051204850002, Alamat: Jl. Merdeka dalam no 77")
logits = sess.run(["logits"], {
    "input_ids": np.array([enc.ids], dtype=np.int64),
    "attention_mask": np.array([enc.attention_mask], dtype=np.int64),
})[0]`,
  transformers: `# Hugging Face Transformers (PyTorch safetensors, MIT)
# pip install transformers torch

from transformers import pipeline

redactor = pipeline(
    "token-classification",
    model="nusaterra/redakta-pdp-278m",
    aggregation_strategy="simple",
)

text = "Nama: Siti Aminah, NIK: 3174051204850002, DIPA 023.01.2.419283/2026"
for ent in redactor(text):
    print(ent["entity_group"], ent["word"], round(ent["score"], 3))`,
  cli: `# Air-gapped Rust CLI (bundled inside every Redakta release)
./redakta-cli input.pdf input_REDACTED.pdf ./resources/model \\
  --ocr auto \\
  --min-score 0.50 \\
  --audit input_audit.json

# Inspect the text layer, then review the visible pages
pdftotext input_REDACTED.pdf - | wc -c`,
  bibtex: `@article{irawan2026redakta,
  title   = {Redakta: A 278M Air-Gapped Indonesian UU PDP PII Redactor Outperforming Fine-Tuned 7B LLMs},
  author  = {Irawan, M. Dedi and Harviansyah, Rivaldo},
  year    = {2026},
  note    = {NusaTerra Research. Weights: https://huggingface.co/nusaterra/redakta-pdp-278m}
}`,
};

const codePre = document.getElementById("code-pre");
const copyBtn = document.getElementById("copy-code-btn");
let activeTab = "onnx";

document.querySelectorAll(".code-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeTab = tab.dataset.tab;
    activate(".code-tab",tab);
    copyBtn.textContent = "Copy";
    if (codePre) codePre.textContent = CODE_SNIPPETS[activeTab];
  });
});

if (codePre) codePre.textContent = CODE_SNIPPETS.onnx;

if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPETS[activeTab]);
      copyBtn.textContent = "Copied";
      setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
    } catch {
      window.getSelection().selectAllChildren(codePre);
      copyBtn.textContent = "Select & copy";
    }
  });
}

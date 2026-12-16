// Interactive Hero GPUI Workbench Preview
(function () {
  let mode = "review";
  const armed = new Set(["0", "1", "2", "3", "4"]);
  const burnBtn = document.getElementById("wb-burn-btn");
  const inspCount = document.getElementById("insp-count");

  function sync() {
    if (!burnBtn || !inspCount) return;
    inspCount.textContent = armed.size + local(" / 5 selected", " / 5 dipilih");
    burnBtn.textContent =
      mode === "burned"
        ? local("Edit selection", "Ubah pilihan")
        : local("Preview (", "Pratinjau (") + armed.size + ")";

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

  document.addEventListener("languagechange", sync);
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
    titleID: "Surat Keterangan Verifikasi Bantuan (PDF digital)",
    descID: "Nomor paspor tertutup, tetapi labelnya keliru, yaitu REKENING. Periksa posisi dan label setiap tanda.",
    title: "Surat Keterangan Verifikasi Bantuan (Digital PDF)",
    desc: "The passport number is covered but incorrectly labeled REKENING (bank account). Review both the placement and the label of each mark.",
  },
  scanned: {
    before: "assets/scanned-before.webp",
    after: "assets/scanned-after.webp",
    titleID: "Pindaian fotokopi berstempel (OCR)",
    descID: "Contoh ini menggunakan Tesseract OCR bahasa Indonesia sebelum model teks menandai data pribadi. Periksa tulisan yang buram atau miring.",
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
    showProofText(item);
  });
});

// Developer Bench code tabs
const CODE_SNIPPETS = {
  onnx: `# Run Redakta Text with ONNX Runtime on CPU
# pip install onnxruntime tokenizers huggingface-hub numpy

import numpy as np, onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

rev = "80aa5febb3a2f8b25065e2fdf03a080126a8391d"\nmodel = hf_hub_download("nusaterra/redakta-pdp-278m", "onnx/model_int8.onnx", revision=rev)
tok_f = hf_hub_download("nusaterra/redakta-pdp-278m", "onnx/tokenizer.json", revision=rev)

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
    revision="80aa5febb3a2f8b25065e2fdf03a080126a8391d",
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
    copyBtn.textContent = local("Copy", "Salin");
    if (codePre) codePre.textContent = CODE_SNIPPETS[activeTab];
  });
});

if (codePre) codePre.textContent = CODE_SNIPPETS.onnx;

if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPETS[activeTab]);
      copyBtn.textContent = local("Copied", "Tersalin");
      setTimeout(() => { copyBtn.textContent = local("Copy", "Salin"); }, 1400);
    } catch {
      window.getSelection().selectAllChildren(codePre);
      copyBtn.textContent = local("Select & copy", "Pilih dan salin");
    }
  });
}

function local(en, id) {
  return document.documentElement.lang === "id" ? id : en;
}
function showProofText(item) {
  document.getElementById("proof-title").textContent = local(item.title, item.titleID);
  document.getElementById("proof-desc").textContent = local(item.desc, item.descID);
}
const englishTitle = document.title;
const locales = document.querySelectorAll(".locale button");
function changeLanguage(lang) {
  document.documentElement.lang = lang;
  document.title = local(englishTitle, "NusaTerra Workbench · Samarkan data pribadi pada PDF dan foto");
  locales.forEach(b=>b.setAttribute("aria-pressed",String(b.lang===lang)));
  document.querySelectorAll("[data-idn]").forEach(el=>{
    el.dataset.eng ??= el.textContent;
    el.textContent = local(el.dataset.eng, el.dataset.idn);
  });
  document.querySelectorAll(".bundle a").forEach(el=>{
    el.dataset.enLabel ??= el.getAttribute("aria-label");
    if(el.dataset.enLabel) el.setAttribute("aria-label",local(el.dataset.enLabel,el.dataset.enLabel.replace("Download","Unduh").replace("Checksum for","Checksum untuk")));
  });
  document.querySelector("#compare-range").ariaLabel = local("Compare original and redacted PDF","Bandingkan PDF asli dengan hasil penyamaran");
  document.querySelector("#proof-tabs").ariaLabel = local("Document type","Jenis dokumen");
  document.querySelector(".wb-frame").ariaLabel = local("Interactive Workbench example","Contoh interaktif Workbench");
  document.getElementById("img-before").alt = local("Original sample before redaction","Contoh asli sebelum penyamaran");
  document.getElementById("img-after").alt = local("Sample after redaction","Contoh hasil penyamaran");
  showProofText(PROOF_DATA[document.querySelector("#proof-tabs .active").dataset.proof]);
  copyBtn.textContent = local("Copy", "Salin");
  document.dispatchEvent(new Event("languagechange"));
}
locales.forEach(b => b.onclick = ()=>{
  changeLanguage(b.lang);
  try { localStorage.setItem("nt_lang",b.lang); } catch {}
});
let preferred;
try { preferred = localStorage.getItem("nt_lang"); } catch {}
changeLanguage((preferred || navigator.language).startsWith("id") ? "id" : "en");

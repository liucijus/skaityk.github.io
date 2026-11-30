// Runs Whisper in the background so the page stays responsive.
// Messages in:  { type: "load", model }  |  { type: "run", audio: Float32Array (16 kHz mono) }
// Messages out: { type: "progress", file, loaded, total } | { type: "ready", model }
//               { type: "result", text, ms } | { type: "error", message }
import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js";

env.allowLocalModels = false;          // always fetch from the Hugging Face hub (then cached)

let asr = null, loading = null, current = "";

async function load(model) {
  if (asr && current === model) return post({ type: "ready", model });
  current = model;
  asr = null;
  loading = pipeline("automatic-speech-recognition", model, {
    dtype: "q8",                       // the *_quantized.onnx files
    device: "wasm",                    // works in every browser, Firefox too
    progress_callback: p => {
      if (p.status === "progress") post({ type: "progress", file: p.file, loaded: p.loaded, total: p.total });
    },
  });
  try {
    const p = await loading;
    if (current === model) { asr = p; post({ type: "ready", model }); }
  } catch (e) {
    post({ type: "error", message: "Nepavyko įkelti modelio: " + e.message });
  }
}

async function run(audio) {
  if (!asr) await loading;
  if (!asr) return post({ type: "error", message: "Modelis neįkeltas." });
  const t0 = performance.now();
  try {
    const out = await asr(audio, {
      language: "lithuanian",
      task: "transcribe",
      max_new_tokens: 24,              // a syllable or word is short; stops runaway repeats
    });
    post({ type: "result", text: (out.text || "").trim(), ms: Math.round(performance.now() - t0) });
  } catch (e) {
    post({ type: "error", message: "Atpažinimo klaida: " + e.message });
  }
}

const post = m => self.postMessage(m);
self.onmessage = ({ data }) => {
  if (data.type === "load") load(data.model);
  else if (data.type === "run") run(data.audio);
};

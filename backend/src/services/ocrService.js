const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { createWorker } = require('tesseract.js');

async function preprocess(src) {
  const out = `${src}.prep.png`;
  await sharp(src).rotate().grayscale().normalize().toFile(out);
  return out;
}

// Если языковые файлы лежат локально (TESSDATA_PATH), берём их, иначе Tesseract.js скачает сам
function workerOptions(lang) {
  const dir = process.env.TESSDATA_PATH;
  if (!dir) return {};
  const ok = lang.split('+').every((l) => fs.existsSync(path.join(dir, `${l}.traineddata`)));
  return ok ? { langPath: dir, gzip: false } : {};
}

async function recognize(src, lang) {
  const prepared = await preprocess(src);
  const worker = await createWorker(lang, 1, workerOptions(lang));
  try {
    const { data } = await worker.recognize(prepared);
    return { text: data.text.trim(), confidence: data.confidence };
  } finally {
    await worker.terminate();
    fs.promises.unlink(prepared).catch(() => {});
  }
}

module.exports = { recognize };

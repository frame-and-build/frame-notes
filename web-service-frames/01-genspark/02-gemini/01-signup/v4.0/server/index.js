import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const app = express();
const PORT = 4000;

const ROOT = path.resolve(process.cwd(), "..");
const ASSETS_DIR = path.join(ROOT, "assets");
const TARGET_FILE = path.join(ASSETS_DIR, "film-window.webp");
const BACKUP_FILE = path.join(ASSETS_DIR, "film-window.backup.webp");

app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json({ limit: "2mb" }));
app.use("/assets", express.static(ASSETS_DIR, { etag: false, maxAge: 0 }));

function clamp(value, min, max, fallback) {
  const num = Number(value);
  if (Number.isNaN(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

app.get("/api/film-window/meta", async (_req, res) => {
  try {
    const meta = await sharp(TARGET_FILE).metadata();
    res.json({
      file: "assets/film-window.webp",
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      format: meta.format ?? "webp",
    });
  } catch (err) {
    res.status(500).json({ error: "원본 이미지를 읽을 수 없습니다.", detail: String(err) });
  }
});

app.post("/api/film-window/edit", async (req, res) => {
  try {
    const {
      grayscale = true,
      brightness = 1.02,
      contrast = 1.05,
      rotate = 0,
      flipH = false,
      flipV = false,
      quality = 88,
      crop, // { left, top, width, height }
      saveToDisk = true,
    } = req.body ?? {};

    const safeBrightness = clamp(brightness, 0.3, 2.2, 1.02);
    const safeContrast = clamp(contrast, 0.4, 2.4, 1.05);
    const safeQuality = Math.round(clamp(quality, 40, 100, 88));
    const safeRotate = [0, 90, 180, 270].includes(Number(rotate)) ? Number(rotate) : 0;

    let pipeline = sharp(TARGET_FILE);

    if (crop && [crop.left, crop.top, crop.width, crop.height].every((v) => Number.isFinite(Number(v)))) {
      const meta = await sharp(TARGET_FILE).metadata();
      const left = Math.max(0, Math.round(Number(crop.left)));
      const top = Math.max(0, Math.round(Number(crop.top)));
      const width = Math.min((meta.width ?? left) - left, Math.max(1, Math.round(Number(crop.width))));
      const height = Math.min((meta.height ?? top) - top, Math.max(1, Math.round(Number(crop.height))));
      if (width > 0 && height > 0) {
        pipeline = pipeline.extract({ left, top, width, height });
      }
    }

    if (safeRotate !== 0) pipeline = pipeline.rotate(safeRotate);
    if (flipH) pipeline = pipeline.flop();
    if (flipV) pipeline = pipeline.flip();
    if (grayscale) pipeline = pipeline.grayscale();

    // contrast를 linear(a, b)로 근사 적용
    const offset = -(0.5 * safeContrast - 0.5) * 255;
    pipeline = pipeline.linear(safeContrast, offset).modulate({ brightness: safeBrightness });

    const outputBuffer = await pipeline.webp({ quality: safeQuality }).toBuffer();

    if (saveToDisk) {
      try {
        await fs.access(BACKUP_FILE);
      } catch {
        await fs.copyFile(TARGET_FILE, BACKUP_FILE);
      }
      const tempFile = `${TARGET_FILE}.tmp`;
      await fs.writeFile(tempFile, outputBuffer);
      await fs.rename(tempFile, TARGET_FILE);
    }

    const updatedMeta = await sharp(outputBuffer).metadata();
    res.json({
      saved: Boolean(saveToDisk),
      width: updatedMeta.width ?? 0,
      height: updatedMeta.height ?? 0,
      url: `http://localhost:${PORT}/assets/film-window.webp?t=${Date.now()}`,
    });
  } catch (err) {
    res.status(500).json({ error: "이미지 처리 중 오류가 발생했습니다.", detail: String(err) });
  }
});

app.post("/api/film-window/restore", async (_req, res) => {
  try {
    await fs.copyFile(BACKUP_FILE, TARGET_FILE);
    res.json({
      restored: true,
      url: `http://localhost:${PORT}/assets/film-window.webp?t=${Date.now()}`,
    });
  } catch {
    res.status(404).json({ error: "백업 파일(film-window.backup.webp)이 없습니다." });
  }
});

app.listen(PORT, () => {
  console.log(`Film Lab media server listening on http://localhost:${PORT}`);
});
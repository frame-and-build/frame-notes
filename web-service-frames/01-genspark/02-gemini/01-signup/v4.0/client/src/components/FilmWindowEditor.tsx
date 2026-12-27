import { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost:4000";

interface EditSettings {
  grayscale: boolean;
  brightness: number;
  contrast: number;
  rotate: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
  quality: number;
}

const DEFAULT_SETTINGS: EditSettings = {
  grayscale: true,
  brightness: 1.02,
  contrast: 1.05,
  rotate: 0,
  flipH: false,
  flipV: false,
  quality: 88,
};

export function FilmWindowEditor() {
  const [settings, setSettings] = useState<EditSettings>(DEFAULT_SETTINGS);
  const [imageUrl, setImageUrl] = useState<string>(`${API_BASE}/assets/film-window.webp`);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/film-window/meta`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDimensions({ width: data.width, height: data.height });
      })
      .catch(() => setStatus("백엔드 연결을 확인해 주세요 (포트 4000)."));
  }, []);

  const previewStyle = useMemo(() => {
    const scaleX = settings.flipH ? -1 : 1;
    const scaleY = settings.flipV ? -1 : 1;
    return {
      filter: `${settings.grayscale ? "grayscale(1)" : "grayscale(0)"} brightness(${settings.brightness}) contrast(${settings.contrast})`,
      transform: `rotate(${settings.rotate}deg) scale(${scaleX}, ${scaleY})`,
      transition: "filter 160ms ease, transform 200ms ease",
    };
  }, [settings]);

  async function handleSave() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch(`${API_BASE}/api/film-window/edit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, saveToDisk: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "저장 실패");
      setImageUrl(data.url);
      setDimensions({ width: data.width, height: data.height });
      setStatus(`저장 완료 (${data.width}×${data.height}px)`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "저장 중 오류 발생");
    } finally {
      setSaving(false);
    }
  }

  async function handleRestore() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch(`${API_BASE}/api/film-window/restore`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "복원 실패");
      setSettings(DEFAULT_SETTINGS);
      setImageUrl(data.url);
      setStatus("원본 백업으로 복원했습니다.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "복원 중 오류 발생");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="film-editor" aria-label="필름 윈도우 이미지 편집기">
      <div className="film-editor__preview">
        <img src={imageUrl} alt="편집 중인 film-window.webp" style={previewStyle} />
      </div>

      <div className="film-editor__controls">
        <p className="eyebrow">
          FILM-WINDOW.WEBP {dimensions ? `· ${dimensions.width}×${dimensions.height}` : ""}
        </p>

        <label>
          <input
            type="checkbox"
            checked={settings.grayscale}
            onChange={(e) => setSettings((s) => ({ ...s, grayscale: e.target.checked }))}
          />
          흑백(Grayscale)
        </label>

        <label>
          밝기 ({settings.brightness.toFixed(2)})
          <input
            type="range"
            min={0.5}
            max={1.6}
            step={0.02}
            value={settings.brightness}
            onChange={(e) => setSettings((s) => ({ ...s, brightness: Number(e.target.value) }))}
          />
        </label>

        <label>
          대비 ({settings.contrast.toFixed(2)})
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.02}
            value={settings.contrast}
            onChange={(e) => setSettings((s) => ({ ...s, contrast: Number(e.target.value) }))}
          />
        </label>

        <label>
          WebP 품질 ({settings.quality})
          <input
            type="range"
            min={50}
            max={100}
            step={1}
            value={settings.quality}
            onChange={(e) => setSettings((s) => ({ ...s, quality: Number(e.target.value) }))}
          />
        </label>

        <div className="film-editor__actions">
          <button
            type="button"
            onClick={() =>
              setSettings((s) => ({ ...s, rotate: ((s.rotate + 90) % 360) as EditSettings["rotate"] }))
            }
          >
            90° 회전
          </button>
          <button type="button" onClick={() => setSettings((s) => ({ ...s, flipH: !s.flipH }))}>
            좌우 반전
          </button>
          <button type="button" onClick={() => setSettings((s) => ({ ...s, flipV: !s.flipV }))}>
            상하 반전
          </button>
          <button type="button" onClick={handleSave} disabled={saving}>
            {saving ? "저장 중…" : "WebP 파일로 저장"}
          </button>
          <button type="button" onClick={handleRestore} disabled={saving}>
            원본 복원
          </button>
        </div>

        {status && <p role="status">{status}</p>}
      </div>
    </section>
  );
}
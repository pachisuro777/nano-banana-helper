import type { BuilderState, SavedPreset } from '../types/prompt';

const STORAGE_KEY = 'nano_banana_helper_presets_v1';

/** BuilderState の最低限の構造を満たしているか検証する型ガード */
function isValidBuilderState(value: unknown): value is BuilderState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.purposeId === 'string' &&
    typeof v.subject === 'string' &&
    typeof v.location === 'string' &&
    typeof v.action === 'string' &&
    typeof v.aspectRatio === 'string'
  );
}

/** SavedPreset 配列として有効な要素だけを抽出する */
function sanitizePresets(raw: unknown): SavedPreset[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is SavedPreset => {
    if (typeof item !== 'object' || item === null) return false;
    const obj = item as Record<string, unknown>;
    return (
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.createdAt === 'string' &&
      isValidBuilderState(obj.state)
    );
  });
}

/** localStorage からマイプリセット一覧を読み込む */
export function loadPresets(): SavedPreset[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return sanitizePresets(parsed);
  } catch {
    return [];
  }
}

/** localStorage へマイプリセット一覧を保存する */
export function savePresets(presets: readonly SavedPreset[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    // プライベートモードや容量超過（QuotaExceededError）時の安全フォールバック
    return false;
  }
}

/** 一意なプリセットIDを生成する */
export function createPresetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `preset_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** プリセット一覧を JSON ファイルとしてダウンロードする */
export function exportPresetsToJson(presets: readonly SavedPreset[]): void {
  const json = JSON.stringify(presets, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nano-banana-presets-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** 読み込んだ JSON 文字列を検証し、プリセット配列として返す */
export function parseImportedPresets(jsonText: string): SavedPreset[] {
  const parsed: unknown = JSON.parse(jsonText);
  const valid = sanitizePresets(parsed);
  if (valid.length === 0) {
    throw new Error('有効なプリセットデータが見つかりませんでした。');
  }
  return valid;
}
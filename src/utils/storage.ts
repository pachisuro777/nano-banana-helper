import type { CharacterState } from '../types/character';
import type { AspectRatio, BuilderState, SavedPreset } from '../types/prompt';

const STORAGE_KEY = 'nano_banana_helper_presets_v1';
const CHAR_STORAGE_KEY = 'nano_banana_helper_character_presets_v1';

const VALID_ASPECT_RATIOS = new Set<string>([
  '1:1',
  '16:9',
  '9:16',
  '4:3',
  '3:4',
]);

export interface SavedCharacterPreset {
  id: string;
  name: string;
  createdAt: string;
  state: CharacterState;
}

function isValidAspectRatio(value: unknown): value is AspectRatio {
  return typeof value === 'string' && VALID_ASPECT_RATIOS.has(value);
}

function isValidBuilderState(value: unknown): value is BuilderState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.purposeId === 'string' &&
    typeof v.subject === 'string' &&
    typeof v.location === 'string' &&
    typeof v.action === 'string' &&
    isValidAspectRatio(v.aspectRatio)
  );
}

function isValidCharacterState(value: unknown): value is CharacterState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.styleType === 'string' &&
    typeof v.gender === 'string' &&
    typeof v.ageGroup === 'string' &&
    isValidAspectRatio(v.aspectRatio)
  );
}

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

function sanitizeCharacterPresets(raw: unknown): SavedCharacterPreset[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is SavedCharacterPreset => {
    if (typeof item !== 'object' || item === null) return false;
    const obj = item as Record<string, unknown>;
    return (
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.createdAt === 'string' &&
      isValidCharacterState(obj.state)
    );
  });
}

export function loadPresets(): SavedPreset[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizePresets(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function savePresets(presets: readonly SavedPreset[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}

export function loadCharacterPresets(): SavedCharacterPreset[] {
  try {
    const raw = window.localStorage.getItem(CHAR_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCharacterPresets(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveCharacterPresets(
  presets: readonly SavedCharacterPreset[]
): boolean {
  try {
    window.localStorage.setItem(CHAR_STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}

export function createPresetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `preset_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function downloadJson(data: unknown, filenamePrefix: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPresetsToJson(presets: readonly SavedPreset[]): void {
  downloadJson(presets, 'nano-banana-presets');
}

export function exportCharacterPresetsToJson(
  presets: readonly SavedCharacterPreset[]
): void {
  downloadJson(presets, 'nano-banana-character-presets');
}

export function parseImportedPresets(jsonText: string): SavedPreset[] {
  const parsed: unknown = JSON.parse(jsonText);
  const valid = sanitizePresets(parsed);
  if (valid.length === 0) {
    throw new Error('有効な新規作成プリセットが見つかりませんでした。');
  }
  return valid;
}

export function parseImportedCharacterPresets(
  jsonText: string
): SavedCharacterPreset[] {
  const parsed: unknown = JSON.parse(jsonText);
  const valid = sanitizeCharacterPresets(parsed);
  if (valid.length === 0) {
    throw new Error('有効な人物・キャラプリセットが見つかりませんでした。');
  }
  return valid;
}
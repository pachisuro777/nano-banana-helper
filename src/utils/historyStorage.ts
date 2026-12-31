const HISTORY_STORAGE_KEY = 'nano_banana_helper_copy_history_v1';
const MAX_HISTORY_ITEMS = 20;

export interface CopyHistoryItem {
  id: string;
  modeLabel: string;
  prompt: string;
  copiedAt: string;
}

export function loadCopyHistory(): CopyHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CopyHistoryItem => {
      if (typeof item !== 'object' || item === null) return false;
      const obj = item as Record<string, unknown>;
      return (
        typeof obj.id === 'string' &&
        typeof obj.modeLabel === 'string' &&
        typeof obj.prompt === 'string' &&
        typeof obj.copiedAt === 'string'
      );
    });
  } catch {
    return [];
  }
}

export function saveCopyHistory(items: readonly CopyHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ストレージ容量超過時は無視
  }
}

export function pushCopyHistory(
  current: readonly CopyHistoryItem[],
  modeLabel: string,
  prompt: string
): CopyHistoryItem[] {
  const trimmed = prompt.trim();
  if (!trimmed) return [...current];

  // 直近と完全一致する場合は日時だけ更新して重複を防ぐ
  const filtered = current.filter((item) => item.prompt !== trimmed);
  const now = new Date();
  const copiedAt = `${now.getMonth() + 1}/${now.getDate()} ${String(
    now.getHours()
  ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const nextItem: CopyHistoryItem = {
    id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    modeLabel,
    prompt: trimmed,
    copiedAt,
  };

  return [nextItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
}
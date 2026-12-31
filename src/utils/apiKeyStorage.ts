export type ApiKeyStorageMode = 'memory' | 'local';

const API_KEY_STORAGE_KEY = 'nano_banana_helper_gemini_api_key_v1';

// メモリ保持用のモジュール内変数（リロード・タブ終了で自動消去）
let inMemoryApiKey = '';

/**
 * 現在の保存モードを判定する
 */
export function detectApiKeyStorageMode(): ApiKeyStorageMode {
  try {
    const saved = window.localStorage.getItem(API_KEY_STORAGE_KEY);
    return saved && saved.trim().length > 0 ? 'local' : 'memory';
  } catch {
    return 'memory';
  }
}

/**
 * APIキーを取得する（メモリ優先、なければlocalStorageを確認）
 */
export function loadApiKey(): string {
  if (inMemoryApiKey.trim().length > 0) {
    return inMemoryApiKey.trim();
  }
  try {
    const saved = window.localStorage.getItem(API_KEY_STORAGE_KEY);
    return saved ? saved.trim() : '';
  } catch {
    return '';
  }
}

/**
 * APIキーを保存する（既定はメモリ保持のみ）
 */
export function saveApiKey(
  rawKey: string,
  mode: ApiKeyStorageMode = 'memory'
): void {
  const key = rawKey.trim();
  inMemoryApiKey = key;

  try {
    if (mode === 'local' && key.length > 0) {
      window.localStorage.setItem(API_KEY_STORAGE_KEY, key);
    } else {
      // memoryモード時は残留を防ぐためlocalStorage側を必ず削除
      window.localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // ストレージ不可環境ではメモリ保持のみ継続
  }
}

/**
 * APIキーをメモリ・localStorageの両方から完全消去する
 */
export function clearApiKey(): void {
  inMemoryApiKey = '';
  try {
    window.localStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    // 無視
  }
}

/**
 * UI表示用のマスキング文字列を返す
 */
export function maskApiKey(rawKey: string): string {
  const key = rawKey.trim();
  if (key.length === 0) return '';
  if (key.length <= 8) return '••••••••';
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}

/**
 * 簡易フォーマットチェック（空や明らかな誤入力を弾く）
 */
export function isLikelyValidApiKey(rawKey: string): boolean {
  const key = rawKey.trim();
  return key.length >= 20 && !/\s/.test(key);
}
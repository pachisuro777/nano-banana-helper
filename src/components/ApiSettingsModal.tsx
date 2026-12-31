import { useEffect, useRef, useState } from 'react';
import {
  clearApiKey,
  detectApiKeyStorageMode,
  isLikelyValidApiKey,
  loadApiKey,
  maskApiKey,
  saveApiKey,
  type ApiKeyStorageMode,
} from '../utils/apiKeyStorage';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** 保存・消去後に親（App.tsx）側の状態を同期するためのコールバック */
  onApiKeyChange?: (hasKey: boolean, mode: ApiKeyStorageMode) => void;
}

export function ApiSettingsModal({
  isOpen,
  onClose,
  onApiKeyChange,
}: ApiSettingsModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savedMask, setSavedMask] = useState('');
  const [storageMode, setStorageMode] = useState<ApiKeyStorageMode>('memory');
  const [showRawKey, setShowRawKey] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 開いたタイミングで現在の保存状態を読み込む
    const currentKey = loadApiKey();
    const currentMode = detectApiKeyStorageMode();
    setStorageMode(currentMode);
    setSavedMask(maskApiKey(currentKey));
    setApiKeyInput('');
    setShowRawKey(false);
    setStatusMessage(null);

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = apiKeyInput.trim();
    const existingKey = loadApiKey();

    // 入力欄が空で既存キーがある場合：保存モードの切替のみ反映する
    if (!trimmed && existingKey) {
      saveApiKey(existingKey, storageMode);
      setSavedMask(maskApiKey(existingKey));
      setStatusMessage({
        type: 'success',
        text:
          storageMode === 'local'
            ? '保存モードを「ブラウザに保存（localStorage）」へ変更しました。'
            : '保存モードを「メモリのみ（推奨）」へ変更し、localStorageから削除しました。',
      });
      onApiKeyChange?.(true, storageMode);
      return;
    }

    if (!isLikelyValidApiKey(trimmed)) {
      setStatusMessage({
        type: 'error',
        text: '有効なGemini APIキーの形式ではないようです（空白なし・20文字以上を確認してください）。',
      });
      return;
    }

    saveApiKey(trimmed, storageMode);
    setSavedMask(maskApiKey(trimmed));
    setApiKeyInput('');
    setShowRawKey(false);
    setStatusMessage({
      type: 'success',
      text:
        storageMode === 'local'
          ? 'APIキーをブラウザ（localStorage）に保存しました。'
          : 'APIキーをメモリに一時保存しました（タブを閉じると消去されます）。',
    });
    onApiKeyChange?.(true, storageMode);
  };

  const handleClear = () => {
    clearApiKey();
    setApiKeyInput('');
    setSavedMask('');
    setStorageMode('memory');
    setShowRawKey(false);
    setStatusMessage({
      type: 'success',
      text: 'APIキーをメモリとlocalStorageの両方から完全に消去しました。',
    });
    onApiKeyChange?.(false, 'memory');
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-modal-title"
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="api-settings-modal-title">API設定（BYOK・任意）</h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="閉じる"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <p className="section-note">
            ご自身の Gemini API キーを設定すると、アプリ内から直接画像を生成できます（未設定でもコピー機能はそのまま使えます）。
          </p>

          <div className="api-status-box">
            <span className="api-status-label">現在の状態：</span>
            {savedMask ? (
              <span className="pro-active-badge">
                設定済み（{savedMask}） /{' '}
                {storageMode === 'local' ? 'ブラウザ保存' : 'メモリのみ'}
              </span>
            ) : (
              <span className="api-status-empty">未設定</span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="gemini-api-key-input">
              Gemini API キー{savedMask ? '（変更する場合のみ入力）' : ''}
            </label>
            <div className="api-key-input-row">
              <input
                id="gemini-api-key-input"
                type={showRawKey ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                placeholder="AIza..."
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  setStatusMessage(null);
                }}
              />
              <button
                type="button"
                className="sync-button"
                onClick={() => setShowRawKey((prev) => !prev)}
              >
                {showRawKey ? '隠す' : '表示'}
              </button>
            </div>
          </div>

          <div className="field-group">
            <label>キーの保存方法</label>
            <div className="api-mode-options">
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="apiKeyStorageMode"
                  value="memory"
                  checked={storageMode === 'memory'}
                  onChange={() => setStorageMode('memory')}
                />
                <span>
                  <strong>メモリのみ保持（推奨）</strong> — ページを閉じるか再読み込みすると自動で消去されます
                </span>
              </label>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="apiKeyStorageMode"
                  value="local"
                  checked={storageMode === 'local'}
                  onChange={() => setStorageMode('local')}
                />
                <span>
                  <strong>ブラウザに保存（localStorage）</strong> — 次回アクセス時も入力を省略します（共有PCでは非推奨）
                </span>
              </label>
            </div>
          </div>

          {statusMessage && (
            <p
              className={`api-feedback api-feedback-${statusMessage.type}`}
              role={statusMessage.type === 'error' ? 'alert' : 'status'}
            >
              {statusMessage.text}
            </p>
          )}

          <div className="api-modal-actions">
            <button
              type="button"
              className="primary-button"
              onClick={handleSave}
            >
              保存する
            </button>
            {savedMask && (
              <button
                type="button"
                className="pro-clear-button"
                onClick={handleClear}
              >
                キーを消去
              </button>
            )}
          </div>

          <section className="help-section api-security-notes">
            <h3>安全に使うための設定推奨</h3>
            <ul>
              <li>
                APIキーは{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google AI Studio
                </a>{' '}
                で発行できます。
              </li>
              <li>
                不正利用防止のため、Google Cloud Console 側で{' '}
                <strong>HTTPリファラ制限</strong>（公開URLのみ許可）と{' '}
                <strong>API制限</strong>（Gemini API のみ）の設定を推奨します。
              </li>
              <li>
                キーは本アプリの開発元サーバー等には送信されず、ブラウザから Google の API へ直接送信されます。
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
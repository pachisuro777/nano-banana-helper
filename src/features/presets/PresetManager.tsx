import { useRef, useState } from 'react';
import type { BuilderState, SavedPreset } from '../../types/prompt';
import {
  createPresetId,
  exportPresetsToJson,
  parseImportedPresets,
} from '../../utils/storage';

interface PresetManagerProps {
  presets: readonly SavedPreset[];
  currentBuilder: BuilderState;
  onSavePreset: (preset: SavedPreset) => void;
  onLoadPreset: (state: BuilderState) => void;
  onDeletePreset: (id: string) => void;
  onImportPresets: (imported: SavedPreset[]) => void;
}

export function PresetManager({
  presets,
  currentBuilder,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  onImportPresets,
}: PresetManagerProps) {
  const [presetName, setPresetName] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleSave = () => {
    const trimmed = presetName.trim();
    if (!trimmed) {
      showStatus('プリセット名を入力してください。');
      return;
    }

    const newPreset: SavedPreset = {
      id: createPresetId(),
      name: trimmed,
      createdAt: new Date().toLocaleDateString('ja-JP'),
      state: { ...currentBuilder },
    };

    onSavePreset(newPreset);
    setPresetName('');
    showStatus(`「${trimmed}」を保存しました。`);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseImportedPresets(text);
      onImportPresets(imported);
      showStatus(`${imported.length}件のプリセットを読み込みました。`);
    } catch {
      showStatus('JSONの読み込みに失敗しました。ファイル形式を確認してください。');
    } finally {
      // 同じファイルを連続選択できるよう value をリセット
      e.target.value = '';
    }
  };

  return (
    <div className="card-section">
      <h2>マイプリセット管理</h2>
      <p className="section-note">
        現在「新規作成ビルダー」で入力・選択中の設定を保存し、いつでもワンクリックで呼び出せます。
      </p>

      {/* 新規保存フォーム */}
      <div className="preset-save-row">
        <input
          type="text"
          placeholder="例：SNS用・水彩カフェ風"
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
        />
        <button
          type="button"
          className="preset-save-button"
          onClick={handleSave}
        >
          現在の設定を保存
        </button>
      </div>

      {statusMessage && <p className="preset-status">{statusMessage}</p>}

      {/* JSON 入出力 */}
      <div className="preset-io-row">
        <button
          type="button"
          className="preset-io-button"
          disabled={presets.length === 0}
          onClick={() => exportPresetsToJson(presets)}
        >
          JSONで書き出し
        </button>
        <button
          type="button"
          className="preset-io-button"
          onClick={() => fileInputRef.current?.click()}
        >
          JSONから読み込み
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      {/* 保存済み一覧 */}
      {presets.length === 0 ? (
        <p className="preset-empty">保存されたプリセットはまだありません。</p>
      ) : (
        <ul className="preset-list">
          {presets.map((preset) => (
            <li key={preset.id} className="preset-item">
              <div className="preset-meta">
                <span className="preset-name">{preset.name}</span>
                <span className="preset-date">保存日: {preset.createdAt}</span>
              </div>
              <div className="preset-item-actions">
                <button
                  type="button"
                  className="preset-load-button"
                  onClick={() => {
                    onLoadPreset(preset.state);
                    showStatus(`「${preset.name}」を読み込みました。`);
                  }}
                >
                  呼び出す
                </button>
                <button
                  type="button"
                  className="preset-delete-button"
                  onClick={() => onDeletePreset(preset.id)}
                >
                  削除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
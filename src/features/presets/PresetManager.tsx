import { useEffect, useRef, useState } from 'react';
import type { CharacterState } from '../../types/character';
import type { BuilderState, SavedPreset } from '../../types/prompt';
import {
  createPresetId,
  exportCharacterPresetsToJson,
  exportPresetsToJson,
  parseImportedCharacterPresets,
  parseImportedPresets,
  type SavedCharacterPreset,
} from '../../utils/storage';

type PresetTab = 'builder' | 'character';

interface PresetManagerProps {
  presets: readonly SavedPreset[];
  characterPresets: readonly SavedCharacterPreset[];
  currentBuilder: BuilderState;
  currentCharacter: CharacterState;
  onSavePreset: (preset: SavedPreset) => void;
  onLoadPreset: (state: BuilderState) => void;
  onDeletePreset: (id: string) => void;
  onImportPresets: (imported: SavedPreset[]) => void;
  onSaveCharacterPreset: (preset: SavedCharacterPreset) => void;
  onLoadCharacterPreset: (state: CharacterState) => void;
  onDeleteCharacterPreset: (id: string) => void;
  onImportCharacterPresets: (imported: SavedCharacterPreset[]) => void;
}

export function PresetManager({
  presets,
  characterPresets,
  currentBuilder,
  currentCharacter,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  onImportPresets,
  onSaveCharacterPreset,
  onLoadCharacterPreset,
  onDeleteCharacterPreset,
  onImportCharacterPresets,
}: PresetManagerProps) {
  const [activeTab, setActiveTab] = useState<PresetTab>('builder');
  const [presetName, setPresetName] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const showStatus = (msg: string) => {
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    setStatusMessage(msg);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      statusTimerRef.current = null;
    }, 3000);
  };

  const handleSave = () => {
    const trimmed = presetName.trim();
    if (!trimmed) {
      showStatus('プリセット名を入力してください。');
      return;
    }

    const base = {
      id: createPresetId(),
      name: trimmed,
      createdAt: new Date().toLocaleDateString('ja-JP'),
    };

    if (activeTab === 'builder') {
      onSavePreset({ ...base, state: { ...currentBuilder } });
    } else {
      onSaveCharacterPreset({ ...base, state: { ...currentCharacter } });
    }

    setPresetName('');
    showStatus(`「${trimmed}」を保存しました。`);
  };

  const handleExport = () => {
    if (activeTab === 'builder') {
      exportPresetsToJson(presets);
    } else {
      exportCharacterPresetsToJson(characterPresets);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      if (activeTab === 'builder') {
        const imported = parseImportedPresets(text);
        onImportPresets(imported);
        showStatus(`${imported.length}件の新規作成プリセットを読み込みました。`);
      } else {
        const imported = parseImportedCharacterPresets(text);
        onImportCharacterPresets(imported);
        showStatus(`${imported.length}件の人物プリセットを読み込みました。`);
      }
    } catch {
      showStatus('JSONの読み込みに失敗しました。対象タブとファイル形式を確認してください。');
    } finally {
      e.target.value = '';
    }
  };

  const currentList = activeTab === 'builder' ? presets : characterPresets;

  return (
    <div className="card-section">
      <h2>マイプリセット管理</h2>

      <div className="preset-subtab-row">
        <button
          type="button"
          className={`choice-chip ${activeTab === 'builder' ? 'selected' : ''}`}
          onClick={() => setActiveTab('builder')}
        >
          新規作成ビルダー ({presets.length})
        </button>
        <button
          type="button"
          className={`choice-chip ${activeTab === 'character' ? 'selected' : ''}`}
          onClick={() => setActiveTab('character')}
        >
          人物・キャラ作成 ({characterPresets.length})
        </button>
      </div>

      <p className="section-note">
        {activeTab === 'builder'
          ? '現在「新規作成ビルダー」で入力中の設定を保存・呼び出しできます。'
          : '現在「人物・キャラ作成」で入力中の設定を保存し、同じ人物を別シーンで再利用できます。'}
      </p>

      <div className="preset-save-row">
        <input
          type="text"
          placeholder={
            activeTab === 'builder'
              ? '例：SNS用・水彩カフェ風'
              : '例：主人公キャラ（黒髪ボブ・私服）'
          }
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

      <div className="preset-io-row">
        <button
          type="button"
          className="preset-io-button"
          disabled={currentList.length === 0}
          onClick={handleExport}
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

      {currentList.length === 0 ? (
        <p className="preset-empty">保存されたプリセットはまだありません。</p>
      ) : (
        <ul className="preset-list">
          {activeTab === 'builder'
            ? presets.map((preset) => (
                <li key={preset.id} className="preset-item">
                  <div className="preset-meta">
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-date">保存日: {preset.createdAt}</span>
                  </div>
                  <div className="preset-item-actions">
                    <button
                      type="button"
                      className="preset-load-button"
                      onClick={() => onLoadPreset(preset.state)}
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
              ))
            : characterPresets.map((preset) => (
                <li key={preset.id} className="preset-item">
                  <div className="preset-meta">
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-date">保存日: {preset.createdAt}</span>
                  </div>
                  <div className="preset-item-actions">
                    <button
                      type="button"
                      className="preset-load-button"
                      onClick={() => onLoadCharacterPreset(preset.state)}
                    >
                      呼び出す
                    </button>
                    <button
                      type="button"
                      className="preset-delete-button"
                      onClick={() => onDeleteCharacterPreset(preset.id)}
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
import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { HelpModal } from './components/HelpModal';
import { PURPOSE_PRESETS } from './data/purposes';
import { SAMPLE_TEMPLATES } from './data/samples';
import { VISUAL_CATEGORY_LABELS, VISUAL_OPTIONS } from './data/visualOptions';
import {
  CharacterBuilder,
  INITIAL_CHARACTER_STATE,
} from './features/character/CharacterBuilder';
import { PresetManager } from './features/presets/PresetManager';
import type { CharacterState } from './types/character';
import type {
  AspectRatio,
  BuilderState,
  DiffEditState,
  SavedPreset,
  VisualCategory,
} from './types/prompt';
import { buildCharacterPrompt } from './utils/characterPromptBuilder';
import {
  loadCopyHistory,
  pushCopyHistory,
  saveCopyHistory,
  type CopyHistoryItem,
} from './utils/historyStorage';
import {
  checkNegativePhrases,
  type NegativeWarning,
} from './utils/negativeChecker';
import {
  buildDiffEditPrompt,
  buildGenerationPrompt,
} from './utils/promptBuilder';
import {
  loadCharacterPresets,
  loadPresets,
  saveCharacterPresets,
  savePresets,
  type SavedCharacterPreset,
} from './utils/storage';

type Mode = 'create' | 'character' | 'edit' | 'presets';

const ASPECT_RATIOS: readonly AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];
const VISUAL_CATEGORIES: readonly VisualCategory[] = [
  'style',
  'mood',
  'camera',
  'lighting',
];

const INITIAL_BUILDER_STATE: BuilderState = {
  purposeId: 'sns_post',
  subject: '',
  location: '',
  action: '',
  styleId: null,
  moodId: null,
  cameraId: null,
  lightingId: null,
  aspectRatio: '1:1',
  textInImage: '',
  extraNotes: '',
};

const INITIAL_EDIT_STATE: DiffEditState = {
  keepElements: '',
  changeElements: '',
  strictPreserve: true,
};

function App() {
  const [mode, setMode] = useState<Mode>('create');
  const [builder, setBuilder] = useState<BuilderState>(INITIAL_BUILDER_STATE);
  const [character, setCharacter] = useState<CharacterState>(
    INITIAL_CHARACTER_STATE
  );
  const [editState, setEditState] = useState<DiffEditState>(INITIAL_EDIT_STATE);
  const [presets, setPresets] = useState<SavedPreset[]>(() => loadPresets());
  const [characterPresets, setCharacterPresets] = useState<SavedCharacterPreset[]>(
    () => loadCharacterPresets()
  );
  const [copyHistory, setCopyHistory] = useState<CopyHistoryItem[]>(() =>
    loadCopyHistory()
  );
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [manualPrompt, setManualPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    savePresets(presets);
  }, [presets]);

  useEffect(() => {
    saveCharacterPresets(characterPresets);
  }, [characterPresets]);

  useEffect(() => {
    saveCopyHistory(copyHistory);
  }, [copyHistory]);

  const result = useMemo(() => {
    if (mode === 'character') {
      return buildCharacterPrompt(character);
    }
    if (mode === 'edit') {
      return buildDiffEditPrompt(editState);
    }
    return buildGenerationPrompt(builder, PURPOSE_PRESETS, VISUAL_OPTIONS);
  }, [mode, builder, character, editState]);

  const isManualEditing = manualPrompt !== null;
  const displayPrompt = isManualEditing ? manualPrompt : result.prompt;
  const canCopy = displayPrompt.trim().length > 0;

  const negativeWarnings = useMemo(() => {
    if (mode === 'character') {
      return checkNegativePhrases([
        { key: 'hairStyle', label: '髪型', value: character.hairStyle },
        { key: 'hairColor', label: '髪色・質感', value: character.hairColor },
        { key: 'eyeDetail', label: '目・瞳の特徴', value: character.eyeDetail },
        { key: 'skinAndBody', label: '肌質・体型', value: character.skinAndBody },
        { key: 'uniqueTraits', label: '固有の特徴', value: character.uniqueTraits },
        { key: 'outfitDetail', label: '具体的な服装', value: character.outfitDetail },
        { key: 'accessories', label: '小物・バッグ', value: character.accessories },
        { key: 'backgroundText', label: '背景・場所', value: character.backgroundText },
        { key: 'sceneLocation', label: '新しい場所・背景', value: character.sceneLocation },
        { key: 'sceneAction', label: '新しい行動', value: character.sceneAction },
        { key: 'sceneOutfit', label: '新しい服装', value: character.sceneOutfit },
        {
          key: 'textureFidelity',
          label: '質感ディテール',
          value: character.textureFidelity,
        },
        { key: 'extraNotes', label: 'その他のこだわり', value: character.extraNotes },
      ]);
    }
    if (mode === 'edit') {
      return checkNegativePhrases([
        {
          key: 'changeElements',
          label: '変更・追加したい要素',
          value: editState.changeElements,
        },
      ]);
    }
    return checkNegativePhrases([
      { key: 'subject', label: '誰が／何が', value: builder.subject },
      { key: 'location', label: 'どこで', value: builder.location },
      { key: 'action', label: '何をしているか', value: builder.action },
      { key: 'extraNotes', label: 'その他のこだわり', value: builder.extraNotes },
    ]);
  }, [mode, builder, character, editState]);

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setManualPrompt(null);
  };

  const handlePurposeChange = (purposeId: BuilderState['purposeId']) => {
    const preset = PURPOSE_PRESETS.find((p) => p.id === purposeId);
    setBuilder((prev) => ({
      ...prev,
      purposeId,
      aspectRatio: preset ? preset.defaultAspectRatio : prev.aspectRatio,
    }));
  };

  const handleVisualToggle = (category: VisualCategory, optionId: string) => {
    const keyMap: Record<
      VisualCategory,
      keyof Pick<BuilderState, 'styleId' | 'moodId' | 'cameraId' | 'lightingId'>
    > = {
      style: 'styleId',
      mood: 'moodId',
      camera: 'cameraId',
      lighting: 'lightingId',
    };
    const key = keyMap[category];
    setBuilder((prev) => ({
      ...prev,
      [key]: prev[key] === optionId ? null : optionId,
    }));
  };

  const getSelectedVisualId = (category: VisualCategory): string | null => {
    switch (category) {
      case 'style':
        return builder.styleId;
      case 'mood':
        return builder.moodId;
      case 'camera':
        return builder.cameraId;
      case 'lighting':
        return builder.lightingId;
    }
  };

  const handleApplySuggestion = (warning: NegativeWarning) => {
    if (!warning.replaceWith) return;
    const replacement = warning.replaceWith;

    if (mode === 'character') {
      const key = warning.fieldKey as keyof Pick<
        CharacterState,
        | 'hairStyle'
        | 'hairColor'
        | 'eyeDetail'
        | 'skinAndBody'
        | 'uniqueTraits'
        | 'outfitDetail'
        | 'accessories'
        | 'backgroundText'
        | 'sceneLocation'
        | 'sceneAction'
        | 'sceneOutfit'
        | 'textureFidelity'
        | 'extraNotes'
      >;
      setCharacter((prev) => ({
        ...prev,
        [key]: prev[key].replace(warning.matchedText, replacement),
      }));
      return;
    }

    if (mode === 'edit') {
      if (warning.fieldKey === 'changeElements') {
        setEditState((prev) => ({
          ...prev,
          changeElements: prev.changeElements.replace(
            warning.matchedText,
            replacement
          ),
        }));
      }
      return;
    }

    const key = warning.fieldKey as keyof Pick<
      BuilderState,
      'subject' | 'location' | 'action' | 'extraNotes'
    >;
    setBuilder((prev) => ({
      ...prev,
      [key]: prev[key].replace(warning.matchedText, replacement),
    }));
  };

  // 新規作成ビルダー用プリセット操作
  const handleSavePreset = (preset: SavedPreset) => {
    setPresets((prev) => [preset, ...prev]);
  };

  const handleLoadPreset = (state: BuilderState) => {
    setBuilder({ ...state });
    setManualPrompt(null);
    setMode('create');
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportPresets = (imported: SavedPreset[]) => {
    setPresets((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const uniqueNew = imported.filter((p) => !existingIds.has(p.id));
      return [...uniqueNew, ...prev];
    });
  };

  // 人物・キャラ作成用プリセット操作
  const handleSaveCharacterPreset = (preset: SavedCharacterPreset) => {
    setCharacterPresets((prev) => [preset, ...prev]);
  };

  const handleLoadCharacterPreset = (state: CharacterState) => {
    setCharacter({ ...INITIAL_CHARACTER_STATE, ...state });
    setManualPrompt(null);
    setMode('character');
  };

  const handleDeleteCharacterPreset = (id: string) => {
    setCharacterPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportCharacterPresets = (imported: SavedCharacterPreset[]) => {
    setCharacterPresets((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const uniqueNew = imported.filter((p) => !existingIds.has(p.id));
      return [...uniqueNew, ...prev];
    });
  };

  const handleCopy = async () => {
    if (!canCopy) return;

    try {
      await navigator.clipboard.writeText(displayPrompt);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = displayPrompt;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }

    const modeLabelMap: Record<Mode, string> = {
      create: '新規作成',
      character: '人物・キャラ',
      edit: '差分編集',
      presets: 'プリセット',
    };
    setCopyHistory((prev) =>
      pushCopyHistory(prev, modeLabelMap[mode], displayPrompt)
    );

    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    if (mode === 'character') {
      setCharacter(INITIAL_CHARACTER_STATE);
    } else if (mode === 'edit') {
      setEditState(INITIAL_EDIT_STATE);
    } else {
      setBuilder(INITIAL_BUILDER_STATE);
    }
    setManualPrompt(null);
    setCopied(false);
  };

  const totalPresetCount = presets.length + characterPresets.length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-top">
          <h1>Nano Banana プロンプト補助ツール</h1>
          <button
            type="button"
            className="help-button"
            onClick={() => setIsHelpOpen(true)}
          >
            ？ 使い方・コツ
          </button>
        </div>
        <p className="subtitle">
          選ぶ・埋めるだけで、Gemini向けの自然な画像生成プロンプトを自動作成します。
        </p>
      </header>

      <nav className="tab-bar" aria-label="モード切替">
        <button
          type="button"
          className={`tab-button ${mode === 'create' ? 'active' : ''}`}
          onClick={() => handleModeChange('create')}
        >
          新規作成ビルダー
        </button>
        <button
          type="button"
          className={`tab-button ${mode === 'character' ? 'active' : ''}`}
          onClick={() => handleModeChange('character')}
        >
          人物・キャラ作成
        </button>
        <button
          type="button"
          className={`tab-button ${mode === 'edit' ? 'active' : ''}`}
          onClick={() => handleModeChange('edit')}
        >
          差分編集（修正）
        </button>
        <button
          type="button"
          className={`tab-button ${mode === 'presets' ? 'active' : ''}`}
          onClick={() => handleModeChange('presets')}
        >
          マイプリセット ({totalPresetCount})
        </button>
      </nav>

      <main className="main-layout">
        <section className="form-column">
          {mode === 'create' ? (
            <>
              {/* 0. ワンクリックお試しサンプル */}
              <div className="sample-bar">
                <div className="sample-bar-header">
                  <span className="sample-bar-title">
                    まずはお試し（サンプル入力）
                  </span>
                  <span className="sample-bar-sub">
                    クリックでフォームに自動入力されます
                  </span>
                </div>
                <div className="sample-chip-row">
                  {SAMPLE_TEMPLATES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      className="sample-chip"
                      onClick={() => {
                        setBuilder({ ...sample.state });
                        setManualPrompt(null);
                        setCopied(false);
                      }}
                    >
                      <span className="sample-chip-badge">{sample.badge}</span>
                      <span>{sample.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. 用途選択 */}
              <div className="card-section">
                <h2>1. 何に使う画像ですか？</h2>
                <div className="option-grid">
                  {PURPOSE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`option-card ${
                        builder.purposeId === preset.id ? 'selected' : ''
                      }`}
                      onClick={() => handlePurposeChange(preset.id)}
                    >
                      <span className="option-title">{preset.label}</span>
                      <span className="option-hint">{preset.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. コア3要素 */}
              <div className="card-section">
                <h2>2. 基本の内容を入力</h2>
                <div className="field-group">
                  <label htmlFor="subject">誰が／何が（必須）</label>
                  <input
                    id="subject"
                    type="text"
                    placeholder="例：白い子猫、笑顔のビジネスパーソン、新作の抹茶ラテ"
                    value={builder.subject}
                    onChange={(e) =>
                      setBuilder((prev) => ({ ...prev, subject: e.target.value }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="location">どこで（任意）</label>
                  <input
                    id="location"
                    type="text"
                    placeholder="例：日当たりの良いカフェの窓際、未来的な東京の街並み"
                    value={builder.location}
                    onChange={(e) =>
                      setBuilder((prev) => ({ ...prev, location: e.target.value }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="action">何をしているか（任意）</label>
                  <input
                    id="action"
                    type="text"
                    placeholder="例：コーヒーを飲みながら読書、カメラに向かって手を振る"
                    value={builder.action}
                    onChange={(e) =>
                      setBuilder((prev) => ({ ...prev, action: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* 3. ビジュアルカード選択 */}
              <div className="card-section">
                <h2>3. 見た目のテイストを選ぶ（任意・再クリックで解除）</h2>
                {VISUAL_CATEGORIES.map((category) => {
                  const options = VISUAL_OPTIONS.filter(
                    (opt) => opt.category === category
                  );
                  const selectedId = getSelectedVisualId(category);

                  return (
                    <div key={category} className="visual-group">
                      <h3>{VISUAL_CATEGORY_LABELS[category]}</h3>
                      <div className="option-grid">
                        {options.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`option-card ${
                              selectedId === opt.id ? 'selected' : ''
                            }`}
                            onClick={() => handleVisualToggle(category, opt.id)}
                          >
                            <span className="option-title">{opt.label}</span>
                            <span className="option-hint">{opt.hint}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4. 比率・文字入れ・補足 */}
              <div className="card-section">
                <h2>4. 比率・追加指定</h2>
                <div className="field-group">
                  <label>画像の比率</label>
                  <div className="ratio-row">
                    {ASPECT_RATIOS.map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        className={`ratio-button ${
                          builder.aspectRatio === ratio ? 'selected' : ''
                        }`}
                        onClick={() =>
                          setBuilder((prev) => ({ ...prev, aspectRatio: ratio }))
                        }
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="textInImage">画像に入れたい文字（任意）</label>
                  <input
                    id="textInImage"
                    type="text"
                    placeholder="例：SUMMER SALE 50% OFF"
                    value={builder.textInImage}
                    onChange={(e) =>
                      setBuilder((prev) => ({
                        ...prev,
                        textInImage: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="extraNotes">その他のこだわり（任意）</label>
                  <textarea
                    id="extraNotes"
                    rows={2}
                    placeholder="例：全体的にパステルカラーでまとめる、右側に文字用の余白を空ける"
                    value={builder.extraNotes}
                    onChange={(e) =>
                      setBuilder((prev) => ({
                        ...prev,
                        extraNotes: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </>
          ) : mode === 'character' ? (
            /* 人物・キャラ作成モード */
            <CharacterBuilder value={character} onChange={setCharacter} />
          ) : mode === 'edit' ? (
            /* 差分編集モード */
            <div className="card-section">
              <h2>生成済み画像の修正指示を作る</h2>
              <p className="section-note">
                Geminiで生成した直後のチャットに貼り付けて使います。「残すもの」と「変えるもの」を分けると崩れにくくなります。
              </p>

              <div className="field-group">
                <label htmlFor="keepElements">そのまま残す要素（任意）</label>
                <input
                  id="keepElements"
                  type="text"
                  placeholder="例：人物の顔とポーズ、テーブルの上のカップ"
                  value={editState.keepElements}
                  onChange={(e) =>
                    setEditState((prev) => ({
                      ...prev,
                      keepElements: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="field-group">
                <label htmlFor="changeElements">変更・追加したい要素（必須）</label>
                <textarea
                  id="changeElements"
                  rows={3}
                  placeholder="例：背景を夕暮れの海辺に変更し、服の色をネイビーのジャケットに変える"
                  value={editState.changeElements}
                  onChange={(e) =>
                    setEditState((prev) => ({
                      ...prev,
                      changeElements: e.target.value,
                    }))
                  }
                />
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={editState.strictPreserve}
                  onChange={(e) =>
                    setEditState((prev) => ({
                      ...prev,
                      strictPreserve: e.target.checked,
                    }))
                  }
                />
                <span>
                  指定箇所以外（構図・人物・色味等）を変更しない指示を強める
                </span>
              </label>
            </div>
          ) : (
            /* マイプリセット管理モード */
            <PresetManager
              presets={presets}
              characterPresets={characterPresets}
              currentBuilder={builder}
              currentCharacter={character}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
              onDeletePreset={handleDeletePreset}
              onImportPresets={handleImportPresets}
              onSaveCharacterPreset={handleSaveCharacterPreset}
              onLoadCharacterPreset={handleLoadCharacterPreset}
              onDeleteCharacterPreset={handleDeleteCharacterPreset}
              onImportCharacterPresets={handleImportCharacterPresets}
            />
          )}
        </section>

        {/* 出力・ブリッジエリア */}
        <aside className="output-column">
          <div className="output-card">
            <div className="output-header">
              <div className="output-title-group">
                <h2>生成されたプロンプト</h2>
                {isManualEditing && (
                  <span className="manual-badge">手動編集中</span>
                )}
              </div>
              <div className="output-header-actions">
                {isManualEditing && (
                  <button
                    type="button"
                    className="sync-button"
                    onClick={() => setManualPrompt(null)}
                  >
                    フォームに戻す
                  </button>
                )}
                <button
                  type="button"
                  className="reset-button"
                  onClick={handleReset}
                >
                  リセット
                </button>
              </div>
            </div>

            {isManualEditing && (
              <p className="manual-notice">
                手動編集中のため左フォームの変更は反映されません。再度連動させるには「フォームに戻す」を押してください。
              </p>
            )}

            <textarea
              className={`prompt-preview ${isManualEditing ? 'is-manual' : ''}`}
              rows={9}
              value={displayPrompt}
              onChange={(e) => setManualPrompt(e.target.value)}
              placeholder="左側の必須項目を入力すると、ここにGemini向けのプロンプトが自動生成されます（直接編集も可能）。"
            />

            {!isManualEditing && result.hints.length > 0 && (
              <ul className="hint-list">
                {result.hints.map((hint, index) => (
                  <li key={index}>{hint}</li>
                ))}
              </ul>
            )}

            {negativeWarnings.length > 0 && (
              <div className="warning-box" role="alert">
                <p className="warning-title">肯定表現への言い換え提案</p>
                {negativeWarnings.map((w) => (
                  <div key={`${w.fieldKey}-${w.ruleId}`} className="warning-item">
                    <p className="warning-text">
                      <strong>{w.fieldLabel}</strong>の「{w.matchedText}」：
                      {w.message}
                    </p>
                    <p className="warning-suggestion">{w.suggestion}</p>
                    {w.replaceWith && (
                      <button
                        type="button"
                        className="apply-suggestion-button"
                        onClick={() => handleApplySuggestion(w)}
                      >
                        「{w.replaceWith}」に置き換える
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="action-buttons">
              <button
                type="button"
                className="primary-button"
                disabled={!canCopy}
                onClick={handleCopy}
              >
                {copied ? 'コピーしました！' : 'プロンプトをコピー'}
              </button>

              <a
                className="secondary-button"
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noopener noreferrer"
              >
                Geminiを開いて貼り付ける ↗
              </a>
            </div>

            <p className="notice-text">
              ※ Geminiで生成された画像には、AI生成を示す電子透かし（SynthID）が含まれます。
            </p>
          </div>

          {copyHistory.length > 0 && (
            <details className="accordion-section history-section">
              <summary className="accordion-summary">
                コピー履歴（直近 {copyHistory.length}件）
              </summary>
              <div className="accordion-body">
                <div className="history-toolbar">
                  <span className="history-note">クリックでプレビューへ復元</span>
                  <button
                    type="button"
                    className="reset-button"
                    onClick={() => setCopyHistory([])}
                  >
                    履歴を全消去
                  </button>
                </div>
                <ul className="history-list">
                  {copyHistory.map((item) => (
                    <li key={item.id} className="history-item">
                      <button
                        type="button"
                        className="history-item-button"
                        onClick={() => {
                          setManualPrompt(item.prompt);
                          setCopied(false);
                        }}
                      >
                        <span className="history-meta">
                          <span className="sample-chip-badge">{item.modeLabel}</span>
                          <span>{item.copiedAt}</span>
                        </span>
                        <span className="history-preview">
                          {item.prompt.slice(0, 64)}
                          {item.prompt.length > 64 ? '…' : ''}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          )}
        </aside>
      </main>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}

export default App;
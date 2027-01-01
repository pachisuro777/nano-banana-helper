import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import './App.css';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { HelpModal } from './components/HelpModal';
import { PURPOSE_PRESETS } from './data/purposes';
import { SAMPLE_TEMPLATES } from './data/samples';
import { VISUAL_CATEGORY_LABELS, VISUAL_OPTIONS } from './data/visualOptions';
import {
  CharacterBuilder,
  INITIAL_CHARACTER_STATE,
} from './features/character/CharacterBuilder';
import { PresetManager } from './features/presets/PresetManager';
import {
  generateImageWithGeminiApi,
  type GenerateImageResult,
  type ImageSizeOption,
} from './services/geminiImageApi';
import type { CharacterState } from './types/character';
import type {
  AspectRatio,
  BuilderState,
  DiffEditState,
  MultiRefRole,
  MultiRefState,
  SavedPreset,
  VisualCategory,
} from './types/prompt';
import {
  detectApiKeyStorageMode,
  loadApiKey,
  maskApiKey,
  type ApiKeyStorageMode,
} from './utils/apiKeyStorage';
import { buildCharacterPrompt } from './utils/characterPromptBuilder';
import {
  loadCopyHistory,
  pushCopyHistory,
  saveCopyHistory,
  type CopyHistoryItem,
} from './utils/historyStorage';
import {
  dataUrlToAttachedImage,
  resizeImageFile,
  type AttachedReferenceImage,
} from './utils/imageResize';
import {
  checkNegativePhrases,
  type NegativeWarning,
} from './utils/negativeChecker';
import {
  buildDiffEditPrompt,
  buildGenerationPrompt,
  buildMultiRefPrompt,
} from './utils/promptBuilder';
import {
  loadCharacterPresets,
  loadPresets,
  saveCharacterPresets,
  savePresets,
  type SavedCharacterPreset,
} from './utils/storage';

type Mode = 'create' | 'character' | 'edit' | 'presets';
type EditSubMode = 'diff' | 'multiref';

const MAX_REFERENCE_IMAGES = 4;

const ASPECT_RATIOS: readonly AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];
const VISUAL_CATEGORIES: readonly VisualCategory[] = [
  'style',
  'mood',
  'camera',
  'lighting',
];

const TEXT_POSITIONS: readonly string[] = [
  '指定なし',
  '上部中央',
  '中央',
  '下部中央',
  '左上の余白',
  '右側の余白',
];

const TEXT_STYLES: readonly string[] = [
  '指定なし',
  '太字のモダンゴシック体',
  '上品な明朝・セリフ体',
  '温かみのある手書き風',
  '立体的なネオン・ポップ文字',
];

const MULTI_REF_ROLE_OPTIONS: readonly { value: MultiRefRole; label: string }[] = [
  { value: 'subject', label: '主役の人物・被写体' },
  { value: 'background', label: '背景・場所' },
  { value: 'outfit', label: '服装・コスチューム' },
  { value: 'style', label: '画風・色調・タッチ' },
  { value: 'item', label: '小物・商品・持ち物' },
  { value: 'composition', label: '構図・ポーズ' },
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
  layerBackground: '',
  layerMidground: '',
  layerForeground: '',
  useColorPalette: false,
  primaryColor: '#2563eb',
  accentColor: '#f59e0b',
  textPosition: '指定なし',
  textStyle: '指定なし',
};

const INITIAL_EDIT_STATE: DiffEditState = {
  keepElements: '',
  changeElements: '',
  strictPreserve: true,
};

const INITIAL_MULTIREF_STATE: MultiRefState = {
  items: [
    { id: 'ref_1', role: 'subject', note: '' },
    { id: 'ref_2', role: 'background', note: '' },
  ],
  blendInstruction: '',
  aspectRatio: '1:1',
};

const CHARACTER_TEXT_KEYS = new Set<
  keyof Pick<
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
  >
>([
  'hairStyle',
  'hairColor',
  'eyeDetail',
  'skinAndBody',
  'uniqueTraits',
  'outfitDetail',
  'accessories',
  'backgroundText',
  'sceneLocation',
  'sceneAction',
  'sceneOutfit',
  'textureFidelity',
  'extraNotes',
]);

const BUILDER_TEXT_KEYS = new Set<
  keyof Pick<
    BuilderState,
    | 'subject'
    | 'location'
    | 'action'
    | 'layerBackground'
    | 'layerMidground'
    | 'layerForeground'
    | 'extraNotes'
  >
>([
  'subject',
  'location',
  'action',
  'layerBackground',
  'layerMidground',
  'layerForeground',
  'extraNotes',
]);

function isCharacterTextKey(
  key: string
): key is keyof Pick<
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
> {
  return CHARACTER_TEXT_KEYS.has(
    key as keyof Pick<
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
    >
  );
}

function isBuilderTextKey(
  key: string
): key is keyof Pick<
  BuilderState,
  | 'subject'
  | 'location'
  | 'action'
  | 'layerBackground'
  | 'layerMidground'
  | 'layerForeground'
  | 'extraNotes'
> {
  return BUILDER_TEXT_KEYS.has(
    key as keyof Pick<
      BuilderState,
      | 'subject'
      | 'location'
      | 'action'
      | 'layerBackground'
      | 'layerMidground'
      | 'layerForeground'
      | 'extraNotes'
    >
  );
}

function App() {
  const [mode, setMode] = useState<Mode>('create');
  const [editSubMode, setEditSubMode] = useState<EditSubMode>('diff');
  const [builder, setBuilder] = useState<BuilderState>(INITIAL_BUILDER_STATE);
  const [character, setCharacter] = useState<CharacterState>(
    INITIAL_CHARACTER_STATE
  );
  const [editState, setEditState] = useState<DiffEditState>(INITIAL_EDIT_STATE);
  const [multiRefState, setMultiRefState] = useState<MultiRefState>(
    INITIAL_MULTIREF_STATE
  );
  const [presets, setPresets] = useState<SavedPreset[]>(() => loadPresets());
  const [characterPresets, setCharacterPresets] = useState<SavedCharacterPreset[]>(
    () => loadCharacterPresets()
  );
  const [copyHistory, setCopyHistory] = useState<CopyHistoryItem[]>(() =>
    loadCopyHistory()
  );
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isApiSettingsOpen, setIsApiSettingsOpen] = useState(false);
  const [apiKeyMask, setApiKeyMask] = useState(() => maskApiKey(loadApiKey()));
  const [apiStorageMode, setApiStorageMode] = useState<ApiKeyStorageMode>(() =>
    detectApiKeyStorageMode()
  );
  const [imageSize, setImageSize] = useState<ImageSizeOption>('1K');
  const [attachedImages, setAttachedImages] = useState<AttachedReferenceImage[]>(
    []
  );
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<GenerateImageResult | null>(
    null
  );
  const [manualPrompt, setManualPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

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
      if (editSubMode === 'multiref') {
        return buildMultiRefPrompt(multiRefState);
      }
      return buildDiffEditPrompt(editState);
    }
    return buildGenerationPrompt(builder, PURPOSE_PRESETS, VISUAL_OPTIONS);
  }, [mode, editSubMode, builder, character, editState, multiRefState]);

  const isManualEditing = manualPrompt !== null;
  const displayPrompt = isManualEditing ? manualPrompt : result.prompt;
  const canCopy = displayPrompt.trim().length > 0;

  const currentAspectRatio: AspectRatio =
    mode === 'character'
      ? character.aspectRatio
      : mode === 'edit' && editSubMode === 'multiref'
      ? multiRefState.aspectRatio
      : builder.aspectRatio;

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
      if (editSubMode === 'multiref') {
        return checkNegativePhrases([
          {
            key: 'blendInstruction',
            label: '合成・シーンの指示',
            value: multiRefState.blendInstruction,
          },
        ]);
      }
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
      {
        key: 'layerBackground',
        label: '背景（奥）',
        value: builder.layerBackground ?? '',
      },
      {
        key: 'layerMidground',
        label: '中景',
        value: builder.layerMidground ?? '',
      },
      {
        key: 'layerForeground',
        label: '前景（手前）',
        value: builder.layerForeground ?? '',
      },
      { key: 'extraNotes', label: 'その他のこだわり', value: builder.extraNotes },
    ]);
  }, [mode, editSubMode, builder, character, editState, multiRefState]);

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
      if (!isCharacterTextKey(warning.fieldKey)) return;
      const key = warning.fieldKey;
      setCharacter((prev) => ({
        ...prev,
        [key]: prev[key].replace(warning.matchedText, replacement),
      }));
      return;
    }

    if (mode === 'edit') {
      if (editSubMode === 'multiref' && warning.fieldKey === 'blendInstruction') {
        setMultiRefState((prev) => ({
          ...prev,
          blendInstruction: prev.blendInstruction.replace(
            warning.matchedText,
            replacement
          ),
        }));
      } else if (warning.fieldKey === 'changeElements') {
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

    if (!isBuilderTextKey(warning.fieldKey)) return;
    const key = warning.fieldKey;
    setBuilder((prev) => ({
      ...prev,
      [key]: (prev[key] ?? '').replace(warning.matchedText, replacement),
    }));
  };

  // マルチリファレンス操作
  const handleAddMultiRefItem = () => {
    if (multiRefState.items.length >= MAX_REFERENCE_IMAGES) return;
    const defaultRoles: MultiRefRole[] = ['subject', 'background', 'outfit', 'style'];
    const nextRole = defaultRoles[multiRefState.items.length] ?? 'item';
    setMultiRefState((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: `ref_${Date.now()}`, role: nextRole, note: '' },
      ],
    }));
  };

  const handleRemoveMultiRefItem = (id: string) => {
    if (multiRefState.items.length <= 2) return;
    setMultiRefState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleUpdateMultiRefItem = (
    id: string,
    patch: Partial<{ role: MultiRefRole; note: string }>
  ) => {
    setMultiRefState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  // 参照画像アップロード（自動リサイズ＋Base64化）
  const handleReferenceFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = MAX_REFERENCE_IMAGES - attachedImages.length;
    if (remainingSlots <= 0) {
      setImageUploadError(`参照画像は最大${MAX_REFERENCE_IMAGES}枚までです。`);
      event.target.value = '';
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setIsProcessingImages(true);
    setImageUploadError(null);

    try {
      const converted = await Promise.all(
        files.map((file) => resizeImageFile(file))
      );
      setAttachedImages((prev) => [...prev, ...converted]);
      if (fileList.length > remainingSlots) {
        setImageUploadError(
          `最大${MAX_REFERENCE_IMAGES}枚までのため、先頭${remainingSlots}枚のみ追加しました。`
        );
      }
    } catch (err) {
      setImageUploadError(
        err instanceof Error
          ? err.message
          : '画像の読み込み・変換に失敗しました。'
      );
    } finally {
      setIsProcessingImages(false);
      event.target.value = '';
    }
  };

  const handleRemoveAttachedImage = (id: string) => {
    setAttachedImages((prev) => prev.filter((img) => img.id !== id));
    setImageUploadError(null);
  };

  // 新規作成ビルダー用プリセット操作（過去データ互換マージ）
  const handleSavePreset = (preset: SavedPreset) => {
    setPresets((prev) => [preset, ...prev]);
  };

  const handleLoadPreset = (state: BuilderState) => {
    setBuilder({ ...INITIAL_BUILDER_STATE, ...state });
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

  // 人物・キャラ作成用プリセット操作（過去データ互換マージ）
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

    const modeLabel =
      mode === 'edit' && editSubMode === 'multiref'
        ? '複数画像合成'
        : {
            create: '新規作成',
            character: '人物・キャラ',
            edit: '差分編集',
            presets: 'プリセット',
          }[mode];

    setCopyHistory((prev) => pushCopyHistory(prev, modeLabel, displayPrompt));

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleGenerateWithApi = async () => {
    if (!canCopy || isGeneratingImage) return;

    const apiKey = loadApiKey();
    if (!apiKey) {
      setApiError(null);
      setIsApiSettingsOpen(true);
      return;
    }

    setIsGeneratingImage(true);
    setApiError(null);

    try {
      const res = await generateImageWithGeminiApi({
        apiKey,
        prompt: displayPrompt,
        aspectRatio: currentAspectRatio,
        imageSize,
        referenceImages: attachedImages.map(({ mimeType, base64Data }) => ({
          mimeType,
          base64Data,
        })),
      });
      setGeneratedImage(res);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : '画像生成中にエラーが発生しました。'
      );
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleDownloadGeneratedImage = () => {
    if (!generatedImage) return;
    const ext = generatedImage.mimeType.includes('jpeg') ? 'jpg' : 'png';
    const link = document.createElement('a');
    link.href = generatedImage.imageDataUrl;
    link.download = `nano-banana-${Date.now()}.${ext}`;
    link.click();
  };

  const handleUseGeneratedForDiffEdit = () => {
    if (!generatedImage) return;
    try {
      const refImage = dataUrlToAttachedImage(
        generatedImage.imageDataUrl,
        '直前の生成画像'
      );
      setAttachedImages([refImage]);
      setImageUploadError(null);
      setMode('edit');
      setEditSubMode('diff');
      setManualPrompt(null);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : '生成画像の参照セットに失敗しました。'
      );
    }
  };

  const handleReset = () => {
    if (mode === 'presets') return;

    if (mode === 'character') {
      setCharacter(INITIAL_CHARACTER_STATE);
    } else if (mode === 'edit') {
      if (editSubMode === 'multiref') {
        setMultiRefState(INITIAL_MULTIREF_STATE);
      } else {
        setEditState(INITIAL_EDIT_STATE);
      }
    } else {
      setBuilder(INITIAL_BUILDER_STATE);
    }
    setAttachedImages([]);
    setImageUploadError(null);
    setGeneratedImage(null);
    setManualPrompt(null);
    setCopied(false);
    setApiError(null);
  };

  const totalPresetCount = presets.length + characterPresets.length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-top">
          <h1>Nano Banana プロンプト補助ツール</h1>
          <div className="output-header-actions">
            <a
              className="suite-link-button"
              href="https://pachisuro777.github.io/omni-video-helper/"
              target="_blank"
              rel="noreferrer"
            >
              動画 ↗
            </a>
            <a
              className="suite-link-button"
              href="https://pachisuro777.github.io/lyria-music-helper/"
              target="_blank"
              rel="noreferrer"
            >
              音楽 ↗
            </a>
            <button
              type="button"
              className="sync-button"
              onClick={() => setIsApiSettingsOpen(true)}
            >
              API設定
              {apiKeyMask
                ? `（${apiKeyMask}・${apiStorageMode === 'local' ? '保存' : 'メモリ'}）`
                : ''}
            </button>
            <button
              type="button"
              className="help-button"
              onClick={() => setIsHelpOpen(true)}
            >
              ？ 使い方・コツ
            </button>
          </div>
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
          差分編集・合成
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
                        setBuilder({ ...INITIAL_BUILDER_STATE, ...sample.state });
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
                <h2>4. 比率・文字入れ・補足</h2>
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

                {builder.textInImage.trim().length > 0 && (
                  <div className="two-col-fields">
                    <div className="field-group">
                      <label htmlFor="textPosition">文字の配置</label>
                      <select
                        id="textPosition"
                        value={builder.textPosition ?? '指定なし'}
                        onChange={(e) =>
                          setBuilder((prev) => ({
                            ...prev,
                            textPosition: e.target.value,
                          }))
                        }
                      >
                        {TEXT_POSITIONS.map((pos) => (
                          <option key={pos} value={pos}>
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field-group">
                      <label htmlFor="textStyle">文字のデザイン・書体</label>
                      <select
                        id="textStyle"
                        value={builder.textStyle ?? '指定なし'}
                        onChange={(e) =>
                          setBuilder((prev) => ({
                            ...prev,
                            textStyle: e.target.value,
                          }))
                        }
                      >
                        {TEXT_STYLES.map((style) => (
                          <option key={style} value={style}>
                            {style}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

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

              {/* 5. 詳細オプション：空間レイヤー順 ＆ HEXカラー指定 */}
              <details className="accordion-section">
                <summary className="accordion-summary">
                  詳細オプション：空間レイヤー（奥行き）＆ HEXカラー指定（任意）
                </summary>
                <div className="accordion-body">
                  <p className="section-note">
                    背景→中景→前景の順に指定すると、複雑な構図でも奥行きが安定します。
                  </p>
                  <div className="field-group">
                    <label htmlFor="layerBackground">背景（一番奥）</label>
                    <input
                      id="layerBackground"
                      type="text"
                      placeholder="例：夕焼けに染まる遠くの山並みと淡い雲"
                      value={builder.layerBackground ?? ''}
                      onChange={(e) =>
                        setBuilder((prev) => ({
                          ...prev,
                          layerBackground: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="layerMidground">中景（中間）</label>
                    <input
                      id="layerMidground"
                      type="text"
                      placeholder="例：木製のベンチと並木道"
                      value={builder.layerMidground ?? ''}
                      onChange={(e) =>
                        setBuilder((prev) => ({
                          ...prev,
                          layerMidground: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="layerForeground">前景（一番手前）</label>
                    <input
                      id="layerForeground"
                      type="text"
                      placeholder="例：少しぼけた桜の枝と花びら"
                      value={builder.layerForeground ?? ''}
                      onChange={(e) =>
                        setBuilder((prev) => ({
                          ...prev,
                          layerForeground: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <hr className="section-divider" />

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={Boolean(builder.useColorPalette)}
                      onChange={(e) =>
                        setBuilder((prev) => ({
                          ...prev,
                          useColorPalette: e.target.checked,
                        }))
                      }
                    />
                    <span>HEXカラーコードで配色を指定する</span>
                  </label>

                  {builder.useColorPalette && (
                    <div className="color-picker-grid">
                      <div className="field-group">
                        <label htmlFor="primaryColor">メインカラー</label>
                        <div className="color-picker-row">
                          <input
                            id="primaryColor"
                            type="color"
                            className="color-swatch-input"
                            value={builder.primaryColor ?? '#2563eb'}
                            onChange={(e) =>
                              setBuilder((prev) => ({
                                ...prev,
                                primaryColor: e.target.value,
                              }))
                            }
                          />
                          <span className="color-hex-code">
                            {(builder.primaryColor ?? '#2563eb').toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="field-group">
                        <label htmlFor="accentColor">アクセントカラー</label>
                        <div className="color-picker-row">
                          <input
                            id="accentColor"
                            type="color"
                            className="color-swatch-input"
                            value={builder.accentColor ?? '#f59e0b'}
                            onChange={(e) =>
                              setBuilder((prev) => ({
                                ...prev,
                                accentColor: e.target.value,
                              }))
                            }
                          />
                          <span className="color-hex-code">
                            {(builder.accentColor ?? '#f59e0b').toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </details>
            </>
          ) : mode === 'character' ? (
            /* 人物・キャラ作成モード */
            <CharacterBuilder value={character} onChange={setCharacter} />
          ) : mode === 'edit' ? (
            /* 差分編集・複数画像合成モード */
            <>
              <div className="card-section">
                <h2>編集・合成モードの選択</h2>
                <div className="preset-subtab-row">
                  <button
                    type="button"
                    className={`choice-chip ${editSubMode === 'diff' ? 'selected' : ''}`}
                    onClick={() => {
                      setEditSubMode('diff');
                      setManualPrompt(null);
                    }}
                  >
                    1枚の差分編集（部分修正）
                  </button>
                  <button
                    type="button"
                    className={`choice-chip ${
                      editSubMode === 'multiref' ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setEditSubMode('multiref');
                      setManualPrompt(null);
                    }}
                  >
                    複数画像の合成・役割指定（最大4枚）
                  </button>
                </div>
              </div>

              {editSubMode === 'diff' ? (
                <div className="card-section">
                  <h2>生成済み画像の修正指示を作る</h2>
                  <p className="section-note">
                    Geminiで生成した直後のチャットに貼り付けて使います。API直接生成を使う場合は右側の「参照画像」に元画像を添付してください。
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
                <div className="card-section">
                  <h2>複数画像の合成・役割指定（マルチリファレンス）</h2>
                  <p className="section-note">
                    Geminiへ複数枚の画像を添付する際、「画像1＝人物、画像2＝背景」のように役割を明示して自然に合成します。API直接生成を使う場合は右側の「参照画像」に同じ順番で添付してください。
                  </p>

                  {multiRefState.items.map((item, idx) => (
                    <div key={item.id} className="multiref-item-card">
                      <div className="multiref-item-header">
                        <strong>画像 {idx + 1}</strong>
                        {multiRefState.items.length > 2 && (
                          <button
                            type="button"
                            className="reset-button"
                            onClick={() => handleRemoveMultiRefItem(item.id)}
                          >
                            削除
                          </button>
                        )}
                      </div>

                      <div className="two-col-fields">
                        <div className="field-group">
                          <label htmlFor={`ref-role-${item.id}`}>役割</label>
                          <select
                            id={`ref-role-${item.id}`}
                            value={item.role}
                            onChange={(e) =>
                              handleUpdateMultiRefItem(item.id, {
                                role: e.target.value as MultiRefRole,
                              })
                            }
                          >
                            {MULTI_REF_ROLE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="field-group">
                          <label htmlFor={`ref-note-${item.id}`}>補足メモ（任意）</label>
                          <input
                            id={`ref-note-${item.id}`}
                            type="text"
                            placeholder="例：ジャケットだけ採用、右側に配置"
                            value={item.note}
                            onChange={(e) =>
                              handleUpdateMultiRefItem(item.id, {
                                note: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  {multiRefState.items.length < MAX_REFERENCE_IMAGES && (
                    <button
                      type="button"
                      className="sync-button"
                      onClick={handleAddMultiRefItem}
                      style={{ marginBottom: '14px' }}
                    >
                      ＋ 参照画像を追加（最大4枚）
                    </button>
                  )}

                  <div className="field-group">
                    <label htmlFor="blendInstruction">合成・シーンの指示（任意）</label>
                    <textarea
                      id="blendInstruction"
                      rows={2}
                      placeholder="例：画像1の人物が画像2のカフェの窓際でくつろいでいる自然な写真にする"
                      value={multiRefState.blendInstruction}
                      onChange={(e) =>
                        setMultiRefState((prev) => ({
                          ...prev,
                          blendInstruction: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label>出力画像の比率</label>
                    <div className="ratio-row">
                      {ASPECT_RATIOS.map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          className={`ratio-button ${
                            multiRefState.aspectRatio === ratio ? 'selected' : ''
                          }`}
                          onClick={() =>
                            setMultiRefState((prev) => ({
                              ...prev,
                              aspectRatio: ratio,
                            }))
                          }
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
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
                {mode !== 'presets' && (
                  <button
                    type="button"
                    className="reset-button"
                    onClick={handleReset}
                  >
                    リセット
                  </button>
                )}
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

            <div className="api-inline-section">
              <div className="field-group">
                <label htmlFor="api-image-size">API出力サイズ</label>
                <select
                  id="api-image-size"
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value as ImageSizeOption)}
                >
                  <option value="1K">1K（標準・高速）</option>
                  <option value="2K">2K（高精細・文字/質感向け）</option>
                </select>
              </div>

              {/* API送信用 参照画像アップロード（差分編集・マルチリファレンス対応） */}
              <div className="field-group">
                <div className="ref-upload-header">
                  <label htmlFor="api-ref-images">
                    API送信用 参照画像（任意・{attachedImages.length}/
                    {MAX_REFERENCE_IMAGES}枚）
                  </label>
                  {attachedImages.length > 0 && (
                    <button
                      type="button"
                      className="reset-button"
                      onClick={() => {
                        setAttachedImages([]);
                        setImageUploadError(null);
                      }}
                    >
                      全解除
                    </button>
                  )}
                </div>

                <input
                  id="api-ref-images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="ref-file-input"
                  disabled={
                    isProcessingImages ||
                    attachedImages.length >= MAX_REFERENCE_IMAGES
                  }
                  onChange={handleReferenceFileChange}
                />

                {isProcessingImages && (
                  <p className="notice-text">画像をリサイズして読み込み中…</p>
                )}

                {imageUploadError && (
                  <p className="api-feedback api-feedback-error" role="alert">
                    {imageUploadError}
                  </p>
                )}

                {attachedImages.length > 0 && (
                  <ul className="ref-thumb-grid">
                    {attachedImages.map((img, idx) => (
                      <li key={img.id} className="ref-thumb-item">
                        <span className="ref-thumb-badge">画像{idx + 1}</span>
                        <img
                          src={img.dataUrl}
                          alt={`参照画像${idx + 1}: ${img.name}`}
                          className="ref-thumb-img"
                        />
                        <button
                          type="button"
                          className="ref-thumb-remove"
                          aria-label={`参照画像${idx + 1}を削除`}
                          onClick={() => handleRemoveAttachedImage(img.id)}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                className="secondary-button"
                disabled={!canCopy || isGeneratingImage || isProcessingImages}
                onClick={handleGenerateWithApi}
              >
                {isGeneratingImage
                  ? 'APIで生成中…'
                  : apiKeyMask
                  ? `APIで直接生成（BYOK${
                      attachedImages.length > 0
                        ? `・参照${attachedImages.length}枚`
                        : ''
                    }）`
                  : 'APIキーを設定して直接生成'}
              </button>

              {apiError && (
                <p className="api-feedback api-feedback-error" role="alert">
                  {apiError}
                </p>
              )}

              {generatedImage && (
                <div className="api-result-card">
                  <img
                    src={generatedImage.imageDataUrl}
                    alt="APIで生成された画像"
                    className="api-result-image"
                  />
                  {generatedImage.textNote && (
                    <p className="notice-text">{generatedImage.textNote}</p>
                  )}
                  <div className="api-result-actions">
                    <button
                      type="button"
                      className="preset-load-button"
                      onClick={handleDownloadGeneratedImage}
                    >
                      画像を保存
                    </button>
                    <button
                      type="button"
                      className="sync-button"
                      onClick={handleUseGeneratedForDiffEdit}
                    >
                      この画像を元に差分編集
                    </button>
                  </div>
                </div>
              )}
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

      <ApiSettingsModal
        isOpen={isApiSettingsOpen}
        onClose={() => setIsApiSettingsOpen(false)}
        onApiKeyChange={(hasKey, nextMode) => {
          setApiStorageMode(nextMode);
          setApiKeyMask(hasKey ? maskApiKey(loadApiKey()) : '');
          setApiError(null);
        }}
      />
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}

export default App;
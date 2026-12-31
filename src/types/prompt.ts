export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export type VisualCategory = 'style' | 'mood' | 'camera' | 'lighting';

export interface PurposePreset {
  id: string;
  label: string;
  description: string;
  defaultAspectRatio: AspectRatio;
  promptPrefix: string;
  contextPhrase?: string;
}

export interface VisualOption {
  id: string;
  category: VisualCategory;
  label: string;
  hint: string;
  promptPhrase: string;
}

export interface BuilderState {
  purposeId: string;
  subject: string;
  location: string;
  action: string;
  styleId: string | null;
  moodId: string | null;
  cameraId: string | null;
  lightingId: string | null;
  aspectRatio: AspectRatio;
  textInImage: string;
  extraNotes: string;

  // --- フェーズ3追加：空間レイヤー順（背景→中景→前景） ---
  layerBackground?: string;
  layerMidground?: string;
  layerForeground?: string;

  // --- フェーズ3追加：HEXカラー指定 ---
  useColorPalette?: boolean;
  primaryColor?: string;
  accentColor?: string;

  // --- フェーズ3追加：文字デザイン詳細 ---
  textPosition?: string;
  textStyle?: string;
}

export interface DiffEditState {
  keepElements: string;
  changeElements: string;
  strictPreserve: boolean;
}

export type MultiRefRole =
  | 'subject'
  | 'background'
  | 'outfit'
  | 'style'
  | 'item'
  | 'composition';

export interface MultiRefItem {
  id: string;
  role: MultiRefRole;
  note: string;
}

export interface MultiRefState {
  items: MultiRefItem[];
  blendInstruction: string;
  aspectRatio: AspectRatio;
}

export interface SavedPreset {
  id: string;
  name: string;
  createdAt: string;
  state: BuilderState;
}

export interface BuiltPromptResult {
  prompt: string;
  isReady: boolean;
  hints: string[];
}
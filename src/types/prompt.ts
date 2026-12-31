/** 対応アスペクト比 */
export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

/** 用途プリセットの識別子 */
export type PurposeId =
  | 'sns_post'
  | 'diagram'
  | 'icon'
  | 'poster'
  | 'free';

/** ビジュアル選択オプションのカテゴリ */
export type VisualCategory = 'style' | 'mood' | 'camera' | 'lighting';

/** 用途プリセットのマスタ定義 */
export interface PurposePreset {
  id: PurposeId;
  label: string;
  description: string;
  defaultAspectRatio: AspectRatio;
  /** プロンプト冒頭に付与する用途コンテキスト（例：「SNS投稿用のアイキャッチ画像」） */
  contextPhrase: string;
}

/** 画風・雰囲気・構図・照明のカード選択肢定義 */
export interface VisualOption {
  id: string;
  category: VisualCategory;
  label: string;
  /** 初心者向けの短い補足 */
  hint: string;
  /** プロンプトに組み込まれる自然な描写フレーズ */
  promptPhrase: string;
}

/** 新規作成ビルダーの入力状態 */
export interface BuilderState {
  purposeId: PurposeId;
  /** 必須コア3要素 */
  subject: string; // 誰が／何が
  location: string; // どこで
  action: string; // 何をしているか
  /** ビジュアルオプションの選択ID（未選択は null） */
  styleId: string | null;
  moodId: string | null;
  cameraId: string | null;
  lightingId: string | null;
  /** アスペクト比 */
  aspectRatio: AspectRatio;
  /** 任意で追加するテキスト・文字入れ指示（図解・ポスター向け） */
  textInImage: string;
  /** 補足メモ（任意） */
  extraNotes: string;
}

/** 差分編集アシストの入力状態（2回目以降の修正用） */
export interface DiffEditState {
  /** そのまま維持する要素 */
  keepElements: string;
  /** 変更・追加したい要素 */
  changeElements: string;
  /** 変更箇所以外を厳密に保持する指示を強めるか */
  strictPreserve: boolean;
}

/** localStorage保存用のマイプリセット */
export interface SavedPreset {
  id: string;
  name: string;
  createdAt: string;
  state: BuilderState;
}

/** ビルダーから出力されるプロンプト結果 */
export interface BuiltPromptResult {
  /** Geminiへ貼り付ける完成プロンプト */
  prompt: string;
  /** 必須入力（被写体）が満たされているか */
  isReady: boolean;
  /** 未入力や改善余地に関するガイドメッセージ */
  hints: string[];
}
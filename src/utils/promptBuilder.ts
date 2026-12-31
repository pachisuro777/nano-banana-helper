import type {
  BuilderState,
  BuiltPromptResult,
  DiffEditState,
  PurposePreset,
  VisualOption,
} from '../types/prompt';

/** アスペクト比を自然言語の指示文へ変換するマップ */
const ASPECT_RATIO_LABELS: Record<BuilderState['aspectRatio'], string> = {
  '1:1': '正方形（1:1）',
  '16:9': '横長（16:9）',
  '9:16': '縦長（9:16）',
  '4:3': '標準の横長（4:3）',
  '3:4': '標準の縦長（3:4）',
};

/** 文字列の前後空白を除去し、空なら null を返す */
const normalize = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

/** IDから該当するビジュアルオプションのフレーズを取得 */
const findPhrase = (
  options: readonly VisualOption[],
  id: string | null
): string | null => {
  if (!id) return null;
  const found = options.find((opt) => opt.id === id);
  return found ? found.promptPhrase : null;
};

/**
 * 新規作成ビルダーの状態から Nano Banana 向け自然言語プロンプトを生成する
 */
export function buildGenerationPrompt(
  state: BuilderState,
  purposes: readonly PurposePreset[],
  visualOptions: readonly VisualOption[]
): BuiltPromptResult {
  const hints: string[] = [];
  const subject = normalize(state.subject);
  const location = normalize(state.location);
  const action = normalize(state.action);

  if (!subject) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「誰が／何が（被写体）」を入力するとプロンプトが生成されます。'],
    };
  }

  const purpose = purposes.find((p) => p.id === state.purposeId);
  const sections: string[] = [];

  // 1. 用途コンテキスト（冒頭に配置してモデルの解釈を固定）
  if (purpose && purpose.contextPhrase) {
    sections.push(`${purpose.contextPhrase}を作成してください。`);
  } else {
    sections.push('以下の内容で画像を作成してください。');
  }

  // 2. コアシーンの自然言語合成（空要素による助詞の破綻を防止）
  const sceneParts: string[] = [];
  if (location) sceneParts.push(`${location}で`);
  sceneParts.push(`${subject}が`);
  if (action) {
    sceneParts.push(`${action}しているシーン。`);
  } else {
    sceneParts.push('描かれているシーン。');
  }
  sections.push(sceneParts.join(''));

  // 3. ビジュアル要素（画風・雰囲気・構図・照明）
  const visualPhrases = [
    findPhrase(visualOptions, state.styleId),
    findPhrase(visualOptions, state.moodId),
    findPhrase(visualOptions, state.cameraId),
    findPhrase(visualOptions, state.lightingId),
  ].filter((phrase): phrase is string => phrase !== null);

  if (visualPhrases.length > 0) {
    sections.push(`表現・演出の指定：${visualPhrases.join('、')}。`);
  } else {
    hints.push('画風や雰囲気を1つ以上選ぶと、仕上がりが安定します。');
  }

  // 4. 画像内テキスト指定（図解・ポスター等）
  const textInImage = normalize(state.textInImage);
  if (textInImage) {
    sections.push(
      `画像内のテキスト：「${textInImage}」を読みやすく自然なレイアウトで配置してください。`
    );
  }

  // 5. 補足メモ
  const extraNotes = normalize(state.extraNotes);
  if (extraNotes) {
    sections.push(`追加のこだわり：${extraNotes}`);
  }

  // 6. 縦横比の明示
  sections.push(`画像の比率は${ASPECT_RATIO_LABELS[state.aspectRatio]}にしてください。`);

  return {
    prompt: sections.join('\n'),
    isReady: true,
    hints,
  };
}

/**
 * 2回目以降の修正（差分編集）向けプロンプトを生成する
 */
export function buildDiffEditPrompt(state: DiffEditState): BuiltPromptResult {
  const keep = normalize(state.keepElements);
  const change = normalize(state.changeElements);

  if (!change) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「変更したい要素」を入力してください。'],
    };
  }

  const lines: string[] = [];

  if (keep) {
    lines.push(`元の画像の「${keep}」はそのまま維持してください。`);
  }

  lines.push(`変更点：${change}。`);

  if (state.strictPreserve) {
    lines.push('上記で指定した変更点以外の構図・人物・色味・背景は変えないでください。');
  }

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints: keep ? [] : ['「そのまま残す要素」も書くと、意図しない崩れを防げます。'],
  };
}
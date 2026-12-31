import type {
  AspectRatio,
  BuilderState,
  BuiltPromptResult,
  DiffEditState,
  MultiRefRole,
  MultiRefState,
  PurposePreset,
  VisualOption,
} from '../types/prompt';

const ASPECT_LABELS: Record<AspectRatio, string> = {
  '1:1': '正方形（1:1）',
  '16:9': '横長（16:9）',
  '9:16': '縦長（9:16）',
  '4:3': '標準の横長（4:3）',
  '3:4': '標準の縦長（3:4）',
};

const MULTI_REF_ROLE_LABELS: Record<MultiRefRole, string> = {
  subject: '主役の人物・被写体（顔立ちや特徴を維持）',
  background: '背景・場所・ロケーション',
  outfit: '服装・コスチュームのデザイン',
  style: '画風・色調・タッチ',
  item: '小物・商品・持ち物',
  composition: '構図・ポーズ・カメラアングル',
};

const norm = (s?: string): string | null => {
  if (!s) return null;
  const t = s.trim();
  return t.length > 0 ? t : null;
};

export function buildGenerationPrompt(
  state: BuilderState,
  purposes: readonly PurposePreset[],
  visuals: readonly VisualOption[]
): BuiltPromptResult {
  const subject = norm(state.subject);
  const location = norm(state.location);
  const action = norm(state.action);
  const textInImage = norm(state.textInImage);
  const extraNotes = norm(state.extraNotes);

  const layerBg = norm(state.layerBackground);
  const layerMid = norm(state.layerMidground);
  const layerFg = norm(state.layerForeground);

  const hints: string[] = [];

  if (!subject) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「誰が／何が」を入力するとプロンプトが自動生成されます。'],
    };
  }

  const purpose = purposes.find((p) => p.id === state.purposeId);
  const lines: string[] = [];

  // 1. 用途とコア3要素
  const coreParts: string[] = [];
  if (location) coreParts.push(`${location}で`);
  if (action) {
    coreParts.push(`${action}している${subject}`);
  } else {
    coreParts.push(subject);
  }

  const prefix = purpose?.promptPrefix ?? '画像';
  lines.push(`${coreParts.join('、')}の${prefix}を作成してください。`);

  // 2. 空間レイヤー順（背景 → 中景 → 前景）
  const layerParts: string[] = [];
  if (layerBg) layerParts.push(`背景（奥）には${layerBg}`);
  if (layerMid) layerParts.push(`中景には${layerMid}`);
  if (layerFg) layerParts.push(`前景（手前）には${layerFg}`);
  if (layerParts.length > 0) {
    lines.push(`空間の奥行き構成：${layerParts.join('、')}を配置してください。`);
  }

  // 3. ビジュアル要素
  const selectedIds = [
    state.styleId,
    state.moodId,
    state.cameraId,
    state.lightingId,
  ].filter((id): id is string => id !== null);

  const visualPhrases = selectedIds
    .map((id) => visuals.find((v) => v.id === id)?.promptPhrase)
    .filter((p): p is string => Boolean(p));

  if (visualPhrases.length > 0) {
    lines.push(`見た目のテイスト：${visualPhrases.join('、')}。`);
  }

  // 4. カラーパレット（HEX指定）
  if (state.useColorPalette) {
    const primary = norm(state.primaryColor);
    const accent = norm(state.accentColor);
    const colorParts: string[] = [];
    if (primary) colorParts.push(`メインカラーに ${primary}`);
    if (accent) colorParts.push(`アクセントカラーに ${accent}`);
    if (colorParts.length > 0) {
      lines.push(`配色指定：${colorParts.join('、')}を基調に全体を調和させてください。`);
    }
  }

  // 5. 文字入れ＆文字デザイン詳細
  if (textInImage) {
    const pos = norm(state.textPosition);
    const style = norm(state.textStyle);
    const designParts = [
      pos && pos !== '指定なし' ? `配置は${pos}` : null,
      style && style !== '指定なし' ? `書体・デザインは${style}` : null,
    ].filter((v): v is string => v !== null);

    const designSuffix =
      designParts.length > 0 ? `（${designParts.join('、')}）` : '';
    lines.push(
      `画像内に「${textInImage}」という文字を読みやすく正確なスペルで配置してください${designSuffix}。`
    );
  }

  // 6. 補足
  if (extraNotes) {
    lines.push(`追加のこだわり：${extraNotes}`);
  }

  // 7. 比率
  lines.push(`画像の比率は${ASPECT_LABELS[state.aspectRatio]}にしてください。`);

  if (!location && !layerBg) {
    hints.push('「どこで」または「空間レイヤー」を入れると背景の完成度が上がります。');
  }

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints,
  };
}

export function buildDiffEditPrompt(state: DiffEditState): BuiltPromptResult {
  const keep = norm(state.keepElements);
  const change = norm(state.changeElements);

  if (!change) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「変更・追加したい要素」を入力してください。'],
    };
  }

  const lines: string[] = [];
  if (keep) {
    lines.push(`元の画像の「${keep}」はそのまま維持してください。`);
  }
  lines.push(`変更内容：${change}`);
  if (state.strictPreserve) {
    lines.push(
      '重要：上記で指定した変更箇所以外（構図、被写体の特徴、ライティング、全体の色味）は一切変更しないでください。'
    );
  }

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints: ['1回の修正で変更する要素は1〜2点に絞ると崩れにくくなります。'],
  };
}

export function buildMultiRefPrompt(state: MultiRefState): BuiltPromptResult {
  const activeItems = state.items.filter(
    (item) => item.role && (item.note.trim().length > 0 || state.items.length >= 2)
  );
  const blend = norm(state.blendInstruction);

  if (activeItems.length < 2 && !blend) {
    return {
      prompt: '',
      isReady: false,
      hints: ['2枚以上の画像に役割を設定し、合成のイメージを入力してください。'],
    };
  }

  const lines: string[] = [
    '添付した複数の参照画像を以下の役割で組み合わせ、自然で統一感のある1枚の画像を生成してください。',
  ];

  state.items.forEach((item, index) => {
    const roleDesc = MULTI_REF_ROLE_LABELS[item.role];
    const note = norm(item.note);
    const noteText = note ? `（補足：${note}）` : '';
    lines.push(`・画像${index + 1}：${roleDesc}として使用${noteText}`);
  });

  if (blend) {
    lines.push(`合成・シーンの指示：${blend}`);
  }

  lines.push(
    '重要：各画像の要素を違和感なく馴染ませ、光の方向・影・色温度・パースを全体に統一してください。'
  );
  lines.push(`画像の比率は${ASPECT_LABELS[state.aspectRatio]}にしてください。`);

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints: [
      'Geminiへ貼り付ける際は、番号順（画像1、画像2…）になるように画像を添付してから送信してください。',
    ],
  };
}
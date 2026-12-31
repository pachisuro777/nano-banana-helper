import {
  CHAR_ANGLES,
  CHAR_COLOR_TONES,
  CHAR_DOFS,
  CHAR_EXPRESSIONS,
  CHAR_FACE_TYPES,
  CHAR_FRAMINGS,
  CHAR_GAZES,
  CHAR_LENSES,
  CHAR_LIGHTINGS,
  CHAR_OUTFIT_CATEGORIES,
  CHAR_POSES,
  CHAR_STYLE_OPTIONS,
  PRO_CAMERA_BODIES,
  PRO_FILM_STOCKS,
} from '../data/characterOptions';
import type {
  BustLineType,
  CharacterOption,
  CharacterState,
} from '../types/character';
import type { BuiltPromptResult } from '../types/prompt';

const ASPECT_LABELS: Record<CharacterState['aspectRatio'], string> = {
  '1:1': '正方形（1:1）',
  '16:9': '横長（16:9）',
  '9:16': '縦長（9:16）',
  '4:3': '標準の横長（4:3）',
  '3:4': '標準の縦長（3:4）',
};

const BUST_LINE_PHRASES: Record<Exclude<BustLineType, 'unspecified'>, string> = {
  slender: '華奢でスレンダーな上半身のシルエット',
  balanced: 'バランスの取れた自然なプロポーション',
  curvy: 'メリハリのある曲線的なシルエット',
  glamorous: '豊かで立体感のあるグラマラスなプロポーション',
};

const REVEALING_OUTFIT_PATTERN =
  /(水着|ビキニ|下着|ランジェリー|胸元|谷間|露出|キャミソール|チューブトップ|シースルー|透け)/;

const norm = (s: string): string | null => {
  const t = s.trim();
  return t.length > 0 ? t : null;
};

const pick = (list: readonly CharacterOption[], id: string | null): string | null => {
  if (!id) return null;
  return list.find((item) => item.id === id)?.promptPhrase ?? null;
};

export function buildCharacterPrompt(state: CharacterState): BuiltPromptResult {
  const styleObj = CHAR_STYLE_OPTIONS.find((s) => s.id === state.styleType);
  const lines: string[] = [];
  const hints: string[] = [];

  const bustLine: BustLineType = state.bustLine ?? 'unspecified';
  const hasBustLine = bustLine !== 'unspecified' && state.gender !== '男性';
  const isHighVolumeBust =
    hasBustLine && (bustLine === 'curvy' || bustLine === 'glamorous');

  // --- 同一キャラ・別シーン展開モード（参照画像添付前提） ---
  if (state.sameCharacterMode) {
    const charName = norm(state.characterName);
    const nameNote = charName ? `（${charName}）` : '';
    lines.push(
      `添付した参照画像の人物${nameNote}と完全に同一の顔立ち・髪型・髪色・雰囲気を維持したまま、新しいシーンの${styleObj?.promptPhrase ?? '画像'}を作成してください。`
    );

    if (charName) {
      hints.push(
        'キャラクター識別名に実在の著名人・特定個人の名前を入れると安全フィルタでブロックされます。架空の名前を使用してください。'
      );
    }

    const loc = norm(state.sceneLocation);
    const act = norm(state.sceneAction);
    const out = norm(state.sceneOutfit);

    if (loc) lines.push(`新しい場所・背景：${loc}。`);
    if (act) lines.push(`新しい行動・ポーズ：${act}。`);
    if (out) {
      lines.push(`新しい服装：${out}。`);
    } else {
      lines.push('服装：参照画像と同じ服装を維持してください。');
    }

    if (!loc && !act && !out) {
      hints.push('新しい場所・行動・服装のいずれかを入力すると、別シーン展開がスムーズになります。');
    }

    if (
      state.styleType === 'photo' &&
      (REVEALING_OUTFIT_PATTERN.test(state.sceneOutfit) ||
        REVEALING_OUTFIT_PATTERN.test(state.extraNotes))
    ) {
      hints.push(
        '実写の参照画像で露出の高い服装や体型変更を指示すると、安全フィルタでブロックされやすくなります（実在人物の体型変更・親密な描写はポリシー違反となります）。'
      );
    }

    const expression = pick(CHAR_EXPRESSIONS, state.expressionId);
    const gaze = pick(CHAR_GAZES, state.gazeId);
    const shotParts = [
      expression ? `表情は${expression}` : null,
      gaze,
      pick(CHAR_FRAMINGS, state.framingId),
      pick(CHAR_POSES, state.poseId),
      pick(CHAR_ANGLES, state.angleId),
      pick(PRO_CAMERA_BODIES, state.cameraBodyId),
      pick(CHAR_LENSES, state.lensId),
      pick(CHAR_DOFS, state.dofId),
      pick(CHAR_LIGHTINGS, state.lightingId),
      pick(CHAR_COLOR_TONES, state.colorToneId),
      pick(PRO_FILM_STOCKS, state.filmStockId),
    ].filter((v): v is string => v !== null);

    if (shotParts.length > 0) {
      lines.push(`表情・構図・撮影設定：${shotParts.join('、')}。`);
    }

    const extra = norm(state.extraNotes);
    if (extra) lines.push(`追加のこだわり：${extra}`);

    lines.push('重要：参照画像の人物の同一性（顔の造形・髪型・固有の特徴）は変更しないでください。');
    lines.push(`画像の比率は${ASPECT_LABELS[state.aspectRatio]}にしてください。`);
    hints.push('Geminiへ貼り付ける際は、元となるキャラクター画像を1枚添付してから送信してください。');

    return {
      prompt: lines.join('\n'),
      isReady: true,
      hints,
    };
  }

  // --- 通常モード / 三面図モード / 表情差分シートモード ---

  // 1. 出力タイプと基本コンテキスト
  if (state.turnaroundSheet) {
    lines.push(
      `${styleObj?.promptPhrase ?? '人物'}の三面図（左から正面・斜め45度・横90度の3視点を同一スケール・同一の立ち姿勢で横一列に並べたキャラクターリファレンスシート）を作成してください。`
    );
    if (state.framingId !== 'frame_full') {
      hints.push('三面図モードでは構図を「全身」にすると頭から足元まで揃いやすくなります。');
    }
    if (state.aspectRatio === '9:16' || state.aspectRatio === '3:4') {
      hints.push('三面図モードでは3視点を横並びにするため、比率は「16:9」または「4:3」が推奨されます。');
    }
  } else if (state.expressionSheet) {
    lines.push(
      `${styleObj?.promptPhrase ?? '人物'}の表情差分シート（2×2の4分割グリッドで、同一人物の「喜び（笑顔）」「怒り」「悲しみ」「驚き・楽しい」の4つの表情を同一の画風・服装・サイズ感で並べたリファレンスシート）を作成してください。`
    );
    if (state.framingId === 'frame_full') {
      hints.push('表情差分シートでは「バストアップ」または「顔のアップ」にすると表情の違いが分かりやすくなります。');
    }
  } else {
    lines.push(`${styleObj?.promptPhrase ?? '人物画像'}を作成してください。`);
  }

  // 安全フィルタ誤検知の事前ヒント
  const isUnderTwenty =
    state.ageGroup === '子ども（小学生くらい）' ||
    state.ageGroup === '10代前半' ||
    state.ageGroup === '10代後半';

  if (state.styleType === 'photo' && isUnderTwenty) {
    hints.push(
      '実写×10代以下はGeminiの安全フィルタに掛かりやすいため、20代以上またはイラスト調を推奨します。'
    );
  } else if (
    state.styleType === 'photo' &&
    (state.role === '学生' || state.faceTypeId === 'face_cute')
  ) {
    hints.push(
      '実写×「学生」や「かわいい系」は安全フィルタに誤検知される場合があります。ブロックされる場合は20代以上を明記するかイラスト調をお試しください。'
    );
  }

  // バストライン・プロポーション指定に伴う安全フィルタ警告
  if (isHighVolumeBust && (isUnderTwenty || state.role === '学生')) {
    hints.push(
      '【安全フィルタ警告】10代以下・学生とボリューム系の体型指定を組み合わせると、未成年の性的表現として高確率でブロックされます。20代以上へ変更するか体型指定を「指定なし」にしてください。'
    );
  } else if (isHighVolumeBust && state.styleType === 'photo') {
    hints.push(
      '【安全フィルタ注意】実写調でのグラマラス・曲線的な体型強調は安全フィルタに誤検知される場合があります。ブロックされる場合は「標準・バランス型」またはイラスト調をお試しください。'
    );
  }

  if (
    hasBustLine &&
    (REVEALING_OUTFIT_PATTERN.test(state.outfitDetail) ||
      REVEALING_OUTFIT_PATTERN.test(state.extraNotes))
  ) {
    hints.push(
      '【安全フィルタ注意】体型・バストライン指定と露出の高い服装ワード（水着・下着・胸元など）を併用すると生成がブロックされやすくなります。'
    );
  }

  if (norm(state.characterName)) {
    hints.push(
      'キャラクター識別名に実在の著名人・特定個人の名前を入れると安全フィルタでブロックされます。架空の名前を使用してください。'
    );
  }

  // 2. 人物の基本属性
  const identityParts: string[] = [];
  const charName = norm(state.characterName);
  if (charName) identityParts.push(`キャラクター名「${charName}」`);
  if (state.ageGroup !== '指定なし') identityParts.push(state.ageGroup);
  if (state.ethnicityOrSpecies !== '指定なし') identityParts.push(state.ethnicityOrSpecies);
  if (state.gender !== '指定なし') identityParts.push(state.gender);
  if (state.role !== '指定なし') identityParts.push(`役割は${state.role}`);
  if (state.build !== '指定なし') identityParts.push(`体格は${state.build}`);
  if (state.vibe !== '指定なし') identityParts.push(`全体の印象は${state.vibe}`);
  if (state.soloOnly && !state.turnaroundSheet && !state.expressionSheet) {
    identityParts.push('1人のみ（他の人物は含めない）');
  }

  if (identityParts.length > 0) {
    lines.push(`被写体：${identityParts.join('、')}。`);
  } else {
    hints.push('性別や年代、役割などを指定すると、イメージに近い人物が出やすくなります。');
  }

  // 3. 顔・髪・特徴
  const appearanceParts: string[] = [];
  const faceType = pick(CHAR_FACE_TYPES, state.faceTypeId);
  if (faceType) appearanceParts.push(faceType);

  const hairStyle = norm(state.hairStyle);
  const hairColor = norm(state.hairColor);
  if (hairStyle || hairColor) {
    appearanceParts.push(`髪は${[hairColor, hairStyle].filter(Boolean).join('の')}`);
  }
  const eyeDetail = norm(state.eyeDetail);
  if (eyeDetail) appearanceParts.push(`瞳・目元は${eyeDetail}`);
  const skinAndBody = norm(state.skinAndBody);
  if (skinAndBody) appearanceParts.push(`肌質・補足は${skinAndBody}`);
  if (hasBustLine) {
    appearanceParts.push(BUST_LINE_PHRASES[bustLine]);
  }
  const uniqueTraits = norm(state.uniqueTraits);
  if (uniqueTraits) appearanceParts.push(`特徴・装飾として${uniqueTraits}`);

  if (!state.expressionSheet) {
    const expression = pick(CHAR_EXPRESSIONS, state.expressionId);
    if (expression) appearanceParts.push(`表情は${expression}`);
  }
  const gaze = pick(CHAR_GAZES, state.gazeId);
  if (gaze) appearanceParts.push(gaze);

  if (appearanceParts.length > 0) {
    lines.push(`外見・表情：${appearanceParts.join('、')}。`);
  }

  // 4. 服装・小物
  const outfitParts: string[] = [];
  const outfitCat = pick(CHAR_OUTFIT_CATEGORIES, state.outfitCategoryId);
  if (outfitCat) outfitParts.push(outfitCat);
  const outfitDetail = norm(state.outfitDetail);
  if (outfitDetail) outfitParts.push(outfitDetail);
  const accessories = norm(state.accessories);
  if (accessories) outfitParts.push(`小物として${accessories}`);

  if (outfitParts.length > 0) {
    lines.push(`服装・持ち物：${outfitParts.join('、')}。`);
  }

  // 5. 構図・ポーズ・カメラ・プロ撮影機材
  const shotParts = [
    pick(CHAR_FRAMINGS, state.framingId),
    pick(CHAR_POSES, state.poseId),
    pick(CHAR_ANGLES, state.angleId),
    pick(PRO_CAMERA_BODIES, state.cameraBodyId),
    pick(CHAR_LENSES, state.lensId),
    pick(CHAR_DOFS, state.dofId),
  ].filter((v): v is string => v !== null);

  if (shotParts.length > 0) {
    lines.push(`構図・撮影設定：${shotParts.join('、')}。`);
  }

  // 6. 光・色調・フィルム・質感
  const visualParts = [
    pick(CHAR_LIGHTINGS, state.lightingId),
    pick(CHAR_COLOR_TONES, state.colorToneId),
    pick(PRO_FILM_STOCKS, state.filmStockId),
  ].filter((v): v is string => v !== null);

  const textureFidelity = norm(state.textureFidelity);
  if (textureFidelity) {
    visualParts.push(textureFidelity);
  } else if (state.styleType === 'photo' && state.naturalSkinPhoto) {
    visualParts.push('過度なレタッチやプラスチック感を避けた自然な肌の質感');
  }

  if (visualParts.length > 0) {
    lines.push(`光・色調・質感：${visualParts.join('、')}。`);
  }

  // 7. 背景設定
  if (state.backgroundMode === 'plain_white') {
    lines.push('背景：人物が際立つシンプルな無地の白背景。');
  } else if (state.backgroundMode === 'transparent_cutout') {
    lines.push('背景：切り抜き素材として使える透過背景（背景要素や落ち影は入れない）。');
  } else {
    const bg = norm(state.backgroundText);
    if (bg) lines.push(`背景・場所：${bg}。`);
  }

  // 8. ターゲット回避指定（プロ向け）
  const avoid = norm(state.targetedAvoid);
  if (avoid) {
    lines.push(`避ける表現：${avoid}は避けてください。`);
  }

  // 9. 補足メモ
  const extra = norm(state.extraNotes);
  if (extra) {
    lines.push(`追加のこだわり：${extra}`);
  }

  // 10. 比率
  lines.push(`画像の比率は${ASPECT_LABELS[state.aspectRatio]}にしてください。`);

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints,
  };
}
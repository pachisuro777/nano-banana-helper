import { useState } from 'react';
import {
  CHAR_AGE_OPTIONS,
  CHAR_ANGLES,
  CHAR_BUILD_OPTIONS,
  CHAR_COLOR_TONES,
  CHAR_DOFS,
  CHAR_ETHNICITY_OPTIONS,
  CHAR_EXPRESSIONS,
  CHAR_FACE_TYPES,
  CHAR_FRAMINGS,
  CHAR_GAZES,
  CHAR_GENDER_OPTIONS,
  CHAR_LENSES,
  CHAR_LIGHTINGS,
  CHAR_OUTFIT_CATEGORIES,
  CHAR_POSES,
  CHAR_ROLE_OPTIONS,
  CHAR_STYLE_OPTIONS,
  CHAR_VIBE_OPTIONS,
  DETAIL_PRESETS,
  PRO_CAMERA_BODIES,
  PRO_FILM_STOCKS,
} from '../../data/characterOptions';
import { CHARACTER_SAMPLE_TEMPLATES } from '../../data/characterSamples';
import type {
  BustLineType,
  CharacterOption,
  CharacterState,
} from '../../types/character';
import type { AspectRatio } from '../../types/prompt';

const ASPECT_RATIOS: readonly AspectRatio[] = ['3:4', '1:1', '9:16', '4:3', '16:9'];

const BUST_LINE_OPTIONS: readonly { value: BustLineType; label: string }[] = [
  { value: 'unspecified', label: '指定なし' },
  { value: 'slender', label: '控えめ・スレンダー' },
  { value: 'balanced', label: '標準・バランス型' },
  { value: 'curvy', label: 'メリハリ・曲線的' },
  { value: 'glamorous', label: 'ボリュームあり・グラマラス' },
];

type DetailFieldKey = keyof typeof DETAIL_PRESETS;

type SelectableIdKey = keyof Pick<
  CharacterState,
  | 'faceTypeId'
  | 'expressionId'
  | 'gazeId'
  | 'framingId'
  | 'poseId'
  | 'outfitCategoryId'
  | 'angleId'
  | 'lensId'
  | 'dofId'
  | 'lightingId'
  | 'colorToneId'
  | 'cameraBodyId'
  | 'filmStockId'
>;

export const INITIAL_CHARACTER_STATE: CharacterState = {
  styleType: 'photo',
  gender: '指定なし',
  ageGroup: '指定なし',
  ethnicityOrSpecies: '指定なし',
  role: '指定なし',
  vibe: '指定なし',
  build: '指定なし',
  bustLine: 'unspecified',
  faceTypeId: null,
  soloOnly: true,
  expressionId: 'exp_smile',
  gazeId: 'gaze_camera',
  framingId: 'frame_bust',
  poseId: null,
  outfitCategoryId: null,
  aspectRatio: '3:4',
  hairStyle: '',
  hairColor: '',
  eyeDetail: '',
  skinAndBody: '',
  uniqueTraits: '',
  outfitDetail: '',
  accessories: '',
  angleId: null,
  lensId: null,
  dofId: null,
  lightingId: null,
  colorToneId: null,
  backgroundMode: 'custom',
  backgroundText: '',
  turnaroundSheet: false,
  expressionSheet: false,
  naturalSkinPhoto: true,
  extraNotes: '',
  sameCharacterMode: false,
  sceneLocation: '',
  sceneAction: '',
  sceneOutfit: '',
  characterName: '',
  cameraBodyId: null,
  filmStockId: null,
  textureFidelity: '',
  targetedAvoid: '',
};

interface CharacterBuilderProps {
  value: CharacterState;
  onChange: (next: CharacterState) => void;
}

export function CharacterBuilder({ value, onChange }: CharacterBuilderProps) {
  const [showProMode, setShowProMode] = useState(false);

  const proSettingCount = [
    value.characterName.trim(),
    value.cameraBodyId,
    value.filmStockId,
    value.textureFidelity.trim(),
    value.targetedAvoid.trim(),
  ].filter(Boolean).length;

  const update = <K extends keyof CharacterState>(
    key: K,
    nextVal: CharacterState[K]
  ) => {
    onChange({ ...value, [key]: nextVal });
  };

  const handleGenderChange = (nextGender: string) => {
    if (nextGender === '男性') {
      onChange({ ...value, gender: nextGender, bustLine: 'unspecified' });
      return;
    }
    update('gender', nextGender);
  };

  const handleClearProSettings = () => {
    onChange({
      ...value,
      characterName: '',
      cameraBodyId: null,
      filmStockId: null,
      textureFidelity: '',
      targetedAvoid: '',
    });
  };

  const toggleId = (key: SelectableIdKey, id: string) => {
    update(key, value[key] === id ? null : id);
  };

  const appendDetailPreset = (key: DetailFieldKey, phrase: string) => {
    const current = value[key].trim();
    if (!current) {
      update(key, phrase);
      return;
    }
    if (current.includes(phrase)) return;
    update(key, `${current}、${phrase}`);
  };

  // 三面図モード切替（表情差分シートとは排他、オン時は全身・16:9へ自動調整）
  const handleTurnaroundToggle = (checked: boolean) => {
    if (checked) {
      onChange({
        ...value,
        turnaroundSheet: true,
        expressionSheet: false,
        framingId: 'frame_full',
        aspectRatio: '16:9',
      });
    } else {
      update('turnaroundSheet', false);
    }
  };

  // 表情差分シート切替（三面図とは排他、オン時はバストアップ・1:1へ自動調整）
  const handleExpressionSheetToggle = (checked: boolean) => {
    if (checked) {
      onChange({
        ...value,
        expressionSheet: true,
        turnaroundSheet: false,
        framingId: 'frame_bust',
        aspectRatio: '1:1',
      });
    } else {
      update('expressionSheet', false);
    }
  };

  const renderChipGroup = (
    label: string,
    options: readonly CharacterOption[],
    selectedId: string | null,
    fieldKey: SelectableIdKey
  ) => (
    <div className="field-group">
      <label>{label}</label>
      <div className="chip-grid">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`choice-chip ${selectedId === opt.id ? 'selected' : ''}`}
            onClick={() => toggleId(fieldKey, opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderQuickPresets = (key: DetailFieldKey) => (
    <div className="quick-preset-row">
      {DETAIL_PRESETS[key].map((phrase) => {
        const isIncluded = value[key].includes(phrase);
        return (
          <button
            key={phrase}
            type="button"
            className={`quick-preset-chip ${isIncluded ? 'active' : ''}`}
            onClick={() => appendDetailPreset(key, phrase)}
          >
            ＋ {phrase}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* 0. 人物タブ用 ワンクリックお試しサンプル */}
      <div className="sample-bar">
        <div className="sample-bar-header">
          <span className="sample-bar-title">
            人物お試しサンプル（ワンクリック入力）
          </span>
          <span className="sample-bar-sub">
            定番の構成を自動入力します
          </span>
        </div>
        <div className="sample-chip-row">
          {CHARACTER_SAMPLE_TEMPLATES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-chip"
              onClick={() =>
                onChange({ ...INITIAL_CHARACTER_STATE, ...sample.state })
              }
            >
              <span className="sample-chip-badge">{sample.badge}</span>
              <span>{sample.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* モード切替バー（かんたん / プロ詳細） */}
      <div className="pro-mode-bar">
        <div className="pro-mode-info">
          <span className="pro-mode-title">
            {showProMode
              ? 'プロ詳細モード（全項目表示）'
              : 'かんたんモード（基本＋標準詳細）'}
            {proSettingCount > 0 && (
              <span className="pro-active-badge">
                プロ設定 {proSettingCount}件適用中
              </span>
            )}
          </span>
          <span className="pro-mode-desc">
            {showProMode
              ? 'カメラ機材・フィルム銘柄・微細質感・回避指定まで制御できます'
              : '迷わず使える基本構成です。こだわる場合はプロ詳細をONにしてください'}
          </span>
        </div>
        <div className="pro-mode-actions">
          {proSettingCount > 0 && (
            <button
              type="button"
              className="pro-clear-button"
              onClick={handleClearProSettings}
            >
              プロ設定をクリア
            </button>
          )}
          <button
            type="button"
            className={`pro-toggle-button ${showProMode ? 'active' : ''}`}
            onClick={() => setShowProMode((prev) => !prev)}
          >
            {showProMode ? 'プロ詳細：ON' : 'プロ詳細：OFF'}
          </button>
        </div>
      </div>

      {/* 生成モード切替（新規キャラ作成 / 同一キャラ・別シーン展開） */}
      <div className="card-section">
        <h2>作成モードの選択</h2>
        <div className="preset-subtab-row">
          <button
            type="button"
            className={`choice-chip ${!value.sameCharacterMode ? 'selected' : ''}`}
            onClick={() => update('sameCharacterMode', false)}
          >
            新しく人物・キャラを作る
          </button>
          <button
            type="button"
            className={`choice-chip ${value.sameCharacterMode ? 'selected' : ''}`}
            onClick={() => update('sameCharacterMode', true)}
          >
            同一キャラ・別シーン展開（参照画像添付用）
          </button>
        </div>
        {value.sameCharacterMode && (
          <p className="section-note">
            すでに生成したキャラクター画像をGeminiに添付し、顔立ち・髪型を維持したまま場所や行動・服装だけを変える専用プロンプトを作成します。
          </p>
        )}
      </div>

      {/* 1. 出力タイプ */}
      <div className="card-section">
        <h2>1. 人物の出力タイプ</h2>
        <div className="option-grid">
          {CHAR_STYLE_OPTIONS.map((style) => (
            <button
              key={style.id}
              type="button"
              className={`option-card ${
                value.styleType === style.id ? 'selected' : ''
              }`}
              onClick={() => update('styleType', style.id)}
            >
              <span className="option-title">{style.label}</span>
              <span className="option-hint">{style.hint}</span>
            </button>
          ))}
        </div>
      </div>

      {value.sameCharacterMode ? (
        /* 同一キャラ・別シーン展開用フォーム */
        <div className="card-section">
          <h2>2. 別シーンの内容（変更したい要素）</h2>
          <div className="field-group">
            <label htmlFor="scene-location">新しい場所・背景</label>
            <input
              id="scene-location"
              type="text"
              placeholder="例：夕暮れの海辺、雨上がりの商店街、雪の降る駅前"
              value={value.sceneLocation}
              onChange={(e) => update('sceneLocation', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="scene-action">新しい行動・シチュエーション</label>
            <input
              id="scene-action"
              type="text"
              placeholder="例：ベンチに座ってコーヒーを飲んでいる、傘を差して振り返る"
              value={value.sceneAction}
              onChange={(e) => update('sceneAction', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="scene-outfit">新しい服装（空欄なら参照画像の服装を維持）</label>
            <input
              id="scene-outfit"
              type="text"
              placeholder="例：ベージュのトレンチコートとマフラーに着替える"
              value={value.sceneOutfit}
              onChange={(e) => update('sceneOutfit', e.target.value)}
            />
          </div>
        </div>
      ) : (
        /* 通常モード：基本属性（拡充版） */
        <div className="card-section">
          <h2>2. 基本属性・人数</h2>
          <div className="two-col-fields">
            <div className="field-group">
              <label htmlFor="char-gender">性別</label>
              <select
                id="char-gender"
                value={value.gender}
                onChange={(e) => handleGenderChange(e.target.value)}
              >
                {CHAR_GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="char-age">年代</label>
              <select
                id="char-age"
                value={value.ageGroup}
                onChange={(e) => update('ageGroup', e.target.value)}
              >
                {CHAR_AGE_OPTIONS.map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="two-col-fields">
            <div className="field-group">
              <label htmlFor="char-ethnicity">ルーツ・種族</label>
              <select
                id="char-ethnicity"
                value={value.ethnicityOrSpecies}
                onChange={(e) => update('ethnicityOrSpecies', e.target.value)}
              >
                {CHAR_ETHNICITY_OPTIONS.map((eth) => (
                  <option key={eth} value={eth}>
                    {eth}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="char-role">職業・役割</label>
              <select
                id="char-role"
                value={value.role}
                onChange={(e) => update('role', e.target.value)}
              >
                {CHAR_ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="two-col-fields">
            <div className="field-group">
              <label htmlFor="char-vibe">全体の雰囲気・印象</label>
              <select
                id="char-vibe"
                value={value.vibe}
                onChange={(e) => update('vibe', e.target.value)}
              >
                {CHAR_VIBE_OPTIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="char-build">体格・身長感</label>
              <select
                id="char-build"
                value={value.build}
                onChange={(e) => update('build', e.target.value)}
              >
                {CHAR_BUILD_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {value.gender !== '男性' && (
            <div className="field-group">
              <label htmlFor="char-bust-line">
                体型・バストライン（プロポーション／任意）
              </label>
              <select
                id="char-bust-line"
                value={value.bustLine ?? 'unspecified'}
                onChange={(e) =>
                  update('bustLine', e.target.value as BustLineType)
                }
              >
                {BUST_LINE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {renderChipGroup(
            '顔立ち・容姿タイプ（再クリックで解除）',
            CHAR_FACE_TYPES,
            value.faceTypeId,
            'faceTypeId'
          )}

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={value.soloOnly}
              onChange={(e) => update('soloOnly', e.target.checked)}
            />
            <span>1人のみ描写する（背景への他人物混入を防ぐ）</span>
          </label>
        </div>
      )}

      {/* 3. 表情・視線・構図・ポーズ */}
      <div className="card-section">
        <h2>3. 表情・構図・ポーズ（再クリックで解除）</h2>
        {!value.expressionSheet &&
          renderChipGroup('表情', CHAR_EXPRESSIONS, value.expressionId, 'expressionId')}
        {renderChipGroup('視線', CHAR_GAZES, value.gazeId, 'gazeId')}
        {renderChipGroup('構図（切り抜き範囲）', CHAR_FRAMINGS, value.framingId, 'framingId')}
        {renderChipGroup('ポーズ', CHAR_POSES, value.poseId, 'poseId')}
        {!value.sameCharacterMode &&
          renderChipGroup(
            '服装のベース',
            CHAR_OUTFIT_CATEGORIES,
            value.outfitCategoryId,
            'outfitCategoryId'
          )}

        <div className="field-group">
          <label>画像の比率</label>
          <div className="ratio-row">
            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio}
                type="button"
                className={`ratio-button ${
                  value.aspectRatio === ratio ? 'selected' : ''
                }`}
                onClick={() => update('aspectRatio', ratio)}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4〜5. 顔・髪・服装の詳細調整（新規作成モード時のみ表示） */}
      {!value.sameCharacterMode && (
        <>
          <details className="accordion-section">
            <summary className="accordion-summary">
              詳細調整①：顔・髪・肌質・固有の特徴（プリセット＋任意）
            </summary>
            <div className="accordion-body">
              <div className="field-group">
                <label htmlFor="char-hair-style">髪型</label>
                {renderQuickPresets('hairStyle')}
                <input
                  id="char-hair-style"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：肩までのボブ）"
                  value={value.hairStyle}
                  onChange={(e) => update('hairStyle', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="char-hair-color">髪色・質感</label>
                {renderQuickPresets('hairColor')}
                <input
                  id="char-hair-color"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：ツヤのある黒髪）"
                  value={value.hairColor}
                  onChange={(e) => update('hairColor', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="char-eyes">目・瞳の特徴</label>
                {renderQuickPresets('eyeDetail')}
                <input
                  id="char-eyes"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：落ち着いた茶色の瞳）"
                  value={value.eyeDetail}
                  onChange={(e) => update('eyeDetail', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="char-skin-body">肌質・細かな体型メモ</label>
                {renderQuickPresets('skinAndBody')}
                <input
                  id="char-skin-body"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：健康的な自然な肌色）"
                  value={value.skinAndBody}
                  onChange={(e) => update('skinAndBody', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="char-traits">固有の特徴・アクセサリー</label>
                {renderQuickPresets('uniqueTraits')}
                <input
                  id="char-traits"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：細い金縁の丸眼鏡）"
                  value={value.uniqueTraits}
                  onChange={(e) => update('uniqueTraits', e.target.value)}
                />
              </div>
            </div>
          </details>

          <details className="accordion-section">
            <summary className="accordion-summary">
              詳細調整②：服装のディテール・持ち物（プリセット＋任意）
            </summary>
            <div className="accordion-body">
              <div className="field-group">
                <label htmlFor="char-outfit-detail">具体的な服装・色・素材</label>
                {renderQuickPresets('outfitDetail')}
                <textarea
                  id="char-outfit-detail"
                  rows={2}
                  placeholder="候補を選ぶか自由に入力（例：ネイビーのジャケットに白Tシャツ）"
                  value={value.outfitDetail}
                  onChange={(e) => update('outfitDetail', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="char-accessories">手に持つ小物・バッグ等</label>
                {renderQuickPresets('accessories')}
                <input
                  id="char-accessories"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：革製のトートバッグ）"
                  value={value.accessories}
                  onChange={(e) => update('accessories', e.target.value)}
                />
              </div>
            </div>
          </details>
        </>
      )}

      {/* 6. 詳細調整：カメラ・レンズ・光・色調 */}
      <details className="accordion-section">
        <summary className="accordion-summary">
          詳細調整③：カメラ・レンズ・光・色調（任意）
        </summary>
        <div className="accordion-body">
          {renderChipGroup('カメラアングル', CHAR_ANGLES, value.angleId, 'angleId')}
          {renderChipGroup('レンズ焦点距離', CHAR_LENSES, value.lensId, 'lensId')}
          {renderChipGroup('背景のボケ具合（被写界深度）', CHAR_DOFS, value.dofId, 'dofId')}
          {renderChipGroup('ライティング', CHAR_LIGHTINGS, value.lightingId, 'lightingId')}
          {renderChipGroup(
            '色調・カラーグレーディング',
            CHAR_COLOR_TONES,
            value.colorToneId,
            'colorToneId'
          )}

          {value.styleType === 'photo' && !value.sameCharacterMode && (
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={value.naturalSkinPhoto}
                onChange={(e) => update('naturalSkinPhoto', e.target.checked)}
              />
              <span>自然な肌質感を維持する（過度な美肌加工・プラスチック感を防ぐ）</span>
            </label>
          )}
        </div>
      </details>

      {/* 7. 詳細調整：背景・特殊出力・補足 */}
      <details className="accordion-section">
        <summary className="accordion-summary">
          詳細調整④：背景・シート出力・追加のこだわり（プリセット＋任意）
        </summary>
        <div className="accordion-body">
          {!value.sameCharacterMode && (
            <>
              <div className="field-group">
                <label>背景モード</label>
                <div className="chip-grid">
                  <button
                    type="button"
                    className={`choice-chip ${
                      value.backgroundMode === 'custom' ? 'selected' : ''
                    }`}
                    onClick={() => update('backgroundMode', 'custom')}
                  >
                    場所を指定する
                  </button>
                  <button
                    type="button"
                    className={`choice-chip ${
                      value.backgroundMode === 'plain_white' ? 'selected' : ''
                    }`}
                    onClick={() => update('backgroundMode', 'plain_white')}
                  >
                    無地の白背景
                  </button>
                  <button
                    type="button"
                    className={`choice-chip ${
                      value.backgroundMode === 'transparent_cutout' ? 'selected' : ''
                    }`}
                    onClick={() => update('backgroundMode', 'transparent_cutout')}
                  >
                    透過切り抜き向け（影なし）
                  </button>
                </div>
              </div>

              {value.backgroundMode === 'custom' && (
                <div className="field-group">
                  <label htmlFor="char-bg-text">背景・場所の描写</label>
                  {renderQuickPresets('backgroundText')}
                  <input
                    id="char-bg-text"
                    type="text"
                    placeholder="候補を選ぶか自由に入力（例：静かなカフェの窓際）"
                    value={value.backgroundText}
                    onChange={(e) => update('backgroundText', e.target.value)}
                  />
                </div>
              )}

              <div className="field-group">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={value.turnaroundSheet}
                    onChange={(e) => handleTurnaroundToggle(e.target.checked)}
                  />
                  <span>
                    三面図モード（オンにすると構図＝全身・比率＝16:9へ自動調整）
                  </span>
                </label>
              </div>

              <div className="field-group">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={value.expressionSheet}
                    onChange={(e) => handleExpressionSheetToggle(e.target.checked)}
                  />
                  <span>
                    表情差分シート：喜怒哀楽4表情（オンにすると構図＝バストアップ・比率＝1:1へ自動調整）
                  </span>
                </label>
              </div>
            </>
          )}

          <div className="field-group">
            <label htmlFor="char-extra">その他のこだわり</label>
            <textarea
              id="char-extra"
              rows={2}
              placeholder="例：右側にテキスト用の余白を空ける、落ち着いた雰囲気で統一する"
              value={value.extraNotes}
              onChange={(e) => update('extraNotes', e.target.value)}
            />
          </div>
        </div>
      </details>

      {/* 8. プロ向け詳細設定（ON時のみ表示） */}
      {showProMode && (
        <div className="card-section pro-card-section">
          <h2>プロ詳細設定（機材・質感・一貫性・回避指定）</h2>

          <div className="field-group">
            <label htmlFor="char-name">キャラクター識別名（複数シーン展開用・任意）</label>
            <input
              id="char-name"
              type="text"
              placeholder="例：ミサキ、主人公A（名前を固定すると別シーンでも維持しやすくなります）"
              value={value.characterName}
              onChange={(e) => update('characterName', e.target.value)}
            />
          </div>

          {renderChipGroup('カメラ機材', PRO_CAMERA_BODIES, value.cameraBodyId, 'cameraBodyId')}
          {renderChipGroup(
            'フィルム銘柄・再現',
            PRO_FILM_STOCKS,
            value.filmStockId,
            'filmStockId'
          )}

          {!value.sameCharacterMode && (
            <>
              <div className="field-group">
                <label htmlFor="char-texture">質感ディテール（肌・布地・髪の精密指定）</label>
                {renderQuickPresets('textureFidelity')}
                <input
                  id="char-texture"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：自然な肌のキメと毛穴の質感）"
                  value={value.textureFidelity}
                  onChange={(e) => update('textureFidelity', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="char-avoid">ターゲット回避指定（避けたいアーティファクト）</label>
                {renderQuickPresets('targetedAvoid')}
                <input
                  id="char-avoid"
                  type="text"
                  placeholder="候補を選ぶか自由に入力（例：過度な美肌加工やプラスチック肌）"
                  value={value.targetedAvoid}
                  onChange={(e) => update('targetedAvoid', e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
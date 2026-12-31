import {
  CHAR_AGE_OPTIONS,
  CHAR_ANGLES,
  CHAR_COLOR_TONES,
  CHAR_DOFS,
  CHAR_EXPRESSIONS,
  CHAR_FRAMINGS,
  CHAR_GAZES,
  CHAR_GENDER_OPTIONS,
  CHAR_LENSES,
  CHAR_LIGHTINGS,
  CHAR_OUTFIT_CATEGORIES,
  CHAR_POSES,
  CHAR_STYLE_OPTIONS,
} from '../../data/characterOptions';
import type { CharacterOption, CharacterState } from '../../types/character';
import type { AspectRatio } from '../../types/prompt';

const ASPECT_RATIOS: readonly AspectRatio[] = ['3:4', '1:1', '9:16', '4:3', '16:9'];

export const INITIAL_CHARACTER_STATE: CharacterState = {
  styleType: 'photo',
  gender: '指定なし',
  ageGroup: '指定なし',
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
  naturalSkinPhoto: true,
  extraNotes: '',
};

interface CharacterBuilderProps {
  value: CharacterState;
  onChange: (next: CharacterState) => void;
}

export function CharacterBuilder({ value, onChange }: CharacterBuilderProps) {
  const update = <K extends keyof CharacterState>(
    key: K,
    nextVal: CharacterState[K]
  ) => {
    onChange({ ...value, [key]: nextVal });
  };

  const toggleId = (
    key: keyof Pick<
      CharacterState,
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
    >,
    id: string
  ) => {
    update(key, value[key] === id ? null : id);
  };

  const renderChipGroup = (
    label: string,
    options: readonly CharacterOption[],
    selectedId: string | null,
    fieldKey: keyof Pick<
      CharacterState,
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
    >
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

  return (
    <>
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

      {/* 2. 基本属性 */}
      <div className="card-section">
        <h2>2. 基本属性・人数</h2>
        <div className="two-col-fields">
          <div className="field-group">
            <label htmlFor="char-gender">性別・タイプ</label>
            <select
              id="char-gender"
              value={value.gender}
              onChange={(e) => update('gender', e.target.value)}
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

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={value.soloOnly}
            onChange={(e) => update('soloOnly', e.target.checked)}
          />
          <span>1人のみ描写する（背景への他人物混入を防ぐ）</span>
        </label>
      </div>

      {/* 3. 表情・視線・構図・ポーズ */}
      <div className="card-section">
        <h2>3. 表情・構図・ポーズ（再クリックで解除）</h2>
        {renderChipGroup('表情', CHAR_EXPRESSIONS, value.expressionId, 'expressionId')}
        {renderChipGroup('視線', CHAR_GAZES, value.gazeId, 'gazeId')}
        {renderChipGroup('構図（切り抜き範囲）', CHAR_FRAMINGS, value.framingId, 'framingId')}
        {renderChipGroup('ポーズ', CHAR_POSES, value.poseId, 'poseId')}
        {renderChipGroup(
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

      {/* 4. 詳細調整：顔・髪・体型・特徴 */}
      <details className="accordion-section">
        <summary className="accordion-summary">
          詳細調整①：顔・髪・体型・固有の特徴（任意）
        </summary>
        <div className="accordion-body">
          <div className="two-col-fields">
            <div className="field-group">
              <label htmlFor="char-hair-style">髪型</label>
              <input
                id="char-hair-style"
                type="text"
                placeholder="例：肩までのボブ、短めのツーブロック"
                value={value.hairStyle}
                onChange={(e) => update('hairStyle', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="char-hair-color">髪色・質感</label>
              <input
                id="char-hair-color"
                type="text"
                placeholder="例：ツヤのある黒髪、淡いアッシュブラウン"
                value={value.hairColor}
                onChange={(e) => update('hairColor', e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="char-eyes">目・瞳の特徴</label>
            <input
              id="char-eyes"
              type="text"
              placeholder="例：落ち着いた茶色の瞳、はっきりした二重"
              value={value.eyeDetail}
              onChange={(e) => update('eyeDetail', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="char-skin-body">肌質・体型</label>
            <input
              id="char-skin-body"
              type="text"
              placeholder="例：健康的な肌色、すらっとした細身の体型"
              value={value.skinAndBody}
              onChange={(e) => update('skinAndBody', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="char-traits">固有の特徴・アクセサリー</label>
            <input
              id="char-traits"
              type="text"
              placeholder="例：細い金縁の丸眼鏡、左目下の小さなほくろ、シルバーのピアス"
              value={value.uniqueTraits}
              onChange={(e) => update('uniqueTraits', e.target.value)}
            />
          </div>
        </div>
      </details>

      {/* 5. 詳細調整：服装・持ち物 */}
      <details className="accordion-section">
        <summary className="accordion-summary">
          詳細調整②：服装のディテール・持ち物（任意）
        </summary>
        <div className="accordion-body">
          <div className="field-group">
            <label htmlFor="char-outfit-detail">具体的な服装・色・素材</label>
            <textarea
              id="char-outfit-detail"
              rows={2}
              placeholder="例：ネイビーのウールジャケットの下に白いクルーネックTシャツ、ベージュのチノパン"
              value={value.outfitDetail}
              onChange={(e) => update('outfitDetail', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="char-accessories">手に持つ小物・バッグ等</label>
            <input
              id="char-accessories"
              type="text"
              placeholder="例：革製のトートバッグ、温かいコーヒーの紙カップ"
              value={value.accessories}
              onChange={(e) => update('accessories', e.target.value)}
            />
          </div>
        </div>
      </details>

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
          {renderChipGroup('色調・カラーグレーディング', CHAR_COLOR_TONES, value.colorToneId, 'colorToneId')}

          {value.styleType === 'photo' && (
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
          詳細調整④：背景・三面図・追加のこだわり（任意）
        </summary>
        <div className="accordion-body">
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
              <input
                id="char-bg-text"
                type="text"
                placeholder="例：午後の光が差し込む静かな図書館、緑豊かな公園の並木道"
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
                onChange={(e) => update('turnaroundSheet', e.target.checked)}
              />
              <span>三面図モード（正面・斜め45度・横90度を1枚に並べる）</span>
            </label>
          </div>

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
    </>
  );
}
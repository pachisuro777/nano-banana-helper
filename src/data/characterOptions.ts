import type { CharacterOption, CharacterStyleType } from '../types/character';

export const CHAR_STYLE_OPTIONS: readonly {
  id: CharacterStyleType;
  label: string;
  hint: string;
  promptPhrase: string;
}[] = [
  {
    id: 'photo',
    label: '実写ポートレート',
    hint: '自然な質感の写真風',
    promptPhrase: '一眼レフカメラで撮影したようなリアルな人物ポートレート写真',
  },
  {
    id: 'anime',
    label: 'アニメ・イラスト',
    hint: '洗練された2Dキャラクター',
    promptPhrase: 'クリーンな線画と繊細な陰影の現代的な日本のアニメイラスト調キャラクター',
  },
  {
    id: '3d',
    label: '3Dキャラクター',
    hint: '立体感のあるCGモデル風',
    promptPhrase: '高品質な3Dアニメーション映画風の立体キャラクターレンダリング',
  },
  {
    id: 'sheet',
    label: '立ち絵・設定画',
    hint: 'ゲーム・資料向けの全身デザイン',
    promptPhrase: '細部のデザインが分かりやすいキャラクター設定画・立ち絵イラスト',
  },
];

// --- 基本属性マスタ ---

export const CHAR_GENDER_OPTIONS: readonly string[] = [
  '指定なし',
  '女性',
  '男性',
  '中性的な人物',
];

export const CHAR_AGE_OPTIONS: readonly string[] = [
  '指定なし',
  '子ども（小学生くらい）',
  '10代前半',
  '10代後半',
  '20代前半',
  '20代後半',
  '30代',
  '40代',
  '50代',
  '60代',
  '70代以上',
];

export const CHAR_ETHNICITY_OPTIONS: readonly string[] = [
  '指定なし',
  '日本人',
  '東アジア系',
  '欧米系',
  'ミックス（ハーフ）',
  'エルフ（ファンタジー）',
  '獣人・ケモミミ（ファンタジー）',
];

export const CHAR_ROLE_OPTIONS: readonly string[] = [
  '指定なし',
  'ビジネスパーソン',
  '学生',
  'カフェ店員・バリスタ',
  'クリエイター・デザイナー',
  '医師・看護師',
  '教師・講師',
  'アスリート',
  '冒険者・魔法使い',
];

export const CHAR_VIBE_OPTIONS: readonly string[] = [
  '指定なし',
  '清潔感・知的',
  '親しみやすい・柔らかい',
  'クール・都会的',
  '素朴・ナチュラル',
  '華やか・上品',
  'ミステリアス',
];

export const CHAR_BUILD_OPTIONS: readonly string[] = [
  '指定なし',
  '小柄・華奢',
  '標準体型',
  '細身・スリム',
  '高身長・モデル体型',
  '引き締まったスポーティ体型',
  'がっしりした体格',
  'ぽっちゃり・ふくよか',
];

export const CHAR_FACE_TYPES: readonly CharacterOption[] = [
  {
    id: 'face_cute',
    label: 'かわいい系（童顔・愛嬌）',
    promptPhrase: '少し丸みのある輪郭と柔らかく愛嬌のある親しみやすい童顔の顔立ち',
  },
  {
    id: 'face_beauty',
    label: '美人・端正系（きれいめ）',
    promptPhrase: '整ったシャープな輪郭と通った鼻筋、気品のある端正な顔立ち',
  },
  {
    id: 'face_cool_beauty',
    label: 'クールビューティー',
    promptPhrase: '涼しげな切れ長の目元と凛とした骨格、知性と落ち着きを感じるクールビューティーな顔立ち',
  },
  {
    id: 'face_glamorous',
    label: '甘め・華やか系',
    promptPhrase: 'ぱっちりとした華やかな目元と柔らかい輪郭、明るく華のある顔立ち',
  },
  {
    id: 'face_handsome',
    label: 'かっこいい・精悍系',
    promptPhrase: '凛々しい眉と引き締まった骨格、精悍で洗練された顔立ち',
  },
  {
    id: 'face_fresh',
    label: 'さわやか・好印象系',
    promptPhrase: '清潔感のあるすっきりとした目鼻立ち、健康的で爽やかな印象の顔立ち',
  },
  {
    id: 'face_androgynous',
    label: '中性的・アンドロジナス',
    promptPhrase: '性別を感じさせない繊細でシャープな骨格、透明感のある中性的な顔立ち',
  },
  {
    id: 'face_mysterious',
    label: 'ミステリアス・儚げ系',
    promptPhrase: '繊細な輪郭とどこか影のある深い眼差し、儚げでミステリアスな顔立ち',
  },
  {
    id: 'face_ordinary',
    label: '素朴・普通の一般人系',
    promptPhrase: 'モデルのような過度な整い方を避けた、日常にいそうな素朴で飾らない一般人の顔立ち',
  },
  {
    id: 'face_chubby',
    label: 'ぽっちゃり・親しみ系',
    promptPhrase: 'ふっくらとした柔らかい頬と丸みのある輪郭、温かみと親しみやすさのある顔立ち',
  },
  {
    id: 'face_quirky',
    label: '三枚目・個性派・無骨系',
    promptPhrase: 'あえて左右非対称さや無骨な骨格、生活感・愛嬌を残した個性的な三枚目の顔立ち',
  },
  {
    id: 'face_wild',
    label: 'ワイルド・渋い系',
    promptPhrase: '彫りが深く年輪や無骨さを感じる、貫禄と渋みのある顔立ち',
  },
];

// --- 表情・構図・服装ベース ---

export const CHAR_EXPRESSIONS: readonly CharacterOption[] = [
  { id: 'exp_smile', label: '自然な笑顔', promptPhrase: '柔らかく自然な笑顔' },
  { id: 'exp_calm', label: '穏やか・微笑み', promptPhrase: '落ち着いた穏やかな微笑み' },
  { id: 'exp_serious', label: '真剣・クール', promptPhrase: '凛とした真剣でクールな表情' },
  { id: 'exp_neutral', label: '無表情（ニュートラル）', promptPhrase: '力の抜けたニュートラルな表情' },
  { id: 'exp_joy', label: '弾ける笑顔', promptPhrase: '目を細めた明るい満面の笑顔' },
];

export const CHAR_GAZES: readonly CharacterOption[] = [
  { id: 'gaze_camera', label: 'カメラ目線', promptPhrase: 'まっすぐカメラを見つめる視線' },
  { id: 'gaze_away', label: '目線を外す', promptPhrase: 'カメラから少し視線を外した自然な佇まい' },
  { id: 'gaze_side', label: '横を見る', promptPhrase: '画面の横方向を見つめる視線' },
];

export const CHAR_FRAMINGS: readonly CharacterOption[] = [
  { id: 'frame_closeup', label: '顔のアップ', promptPhrase: '顔と表情を中心に切り取ったクローズアップ構図' },
  { id: 'frame_bust', label: 'バストアップ（胸上）', promptPhrase: '胸から上を収めたバストアップ構図' },
  { id: 'frame_waist', label: 'ウエストアップ（腰上）', promptPhrase: '腰から上を収めたミディアムショット' },
  { id: 'frame_full', label: '全身', promptPhrase: '頭から足元まで全身が収まるフルボディ構図' },
];

export const CHAR_POSES: readonly CharacterOption[] = [
  { id: 'pose_stand', label: '正面立ち', promptPhrase: '背筋を伸ばして自然に正面を向いて立っている' },
  { id: 'pose_turn', label: '振り向き', promptPhrase: '肩越しにこちらを振り返っている' },
  { id: 'pose_sit', label: '椅子に座る', promptPhrase: 'リラックスして椅子に腰掛けている' },
  { id: 'pose_walk', label: '歩いている', promptPhrase: '自然な歩幅で前へ歩いている途中' },
  { id: 'pose_arms', label: '腕組み', promptPhrase: '自信に満ちた様子で軽く腕を組んでいる' },
];

export const CHAR_OUTFIT_CATEGORIES: readonly CharacterOption[] = [
  { id: 'out_casual', label: '私服・カジュアル', promptPhrase: '洗練された現代的なカジュアルウェア' },
  { id: 'out_business', label: 'ビジネス・スーツ', promptPhrase: '仕立ての良い清潔感のあるビジネススーツ' },
  { id: 'out_smart', label: 'きれいめ・オフィスカジュアル', promptPhrase: 'ジャケットやニットのきれいめオフィスカジュアル' },
  { id: 'out_japanese', label: '和服・着物', promptPhrase: '上品な柄の和服・着物スタイル' },
  { id: 'out_fantasy', label: 'ファンタジー衣装', promptPhrase: '装飾の細かいファンタジー世界の衣装' },
];

// --- 詳細調整用マスタ（カメラ・光・色調） ---

export const CHAR_ANGLES: readonly CharacterOption[] = [
  { id: 'ang_eye', label: 'アイレベル（目線の高さ）', promptPhrase: '人物の目線と同じ高さの自然なアイレベルアングル' },
  { id: 'ang_low', label: 'ローアングル（下から）', promptPhrase: 'やや下から見上げる印象的なローアングル' },
  { id: 'ang_high', label: 'ハイアングル（上から）', promptPhrase: 'やや上から見下ろす柔らかいハイアングル' },
];

export const CHAR_LENSES: readonly CharacterOption[] = [
  { id: 'lens_35', label: '35mm（背景も広く）', promptPhrase: '35mmレンズで撮影したような背景の広がりを感じる自然な遠近感' },
  { id: 'lens_50', label: '50mm（標準・自然）', promptPhrase: '50mm標準レンズによる歪みの少ない自然な描写' },
  { id: 'lens_85', label: '85mm（ポートレート定番）', promptPhrase: '85mm中望遠ポートレートレンズによる美しい圧縮効果と立体感' },
];

export const CHAR_DOFS: readonly CharacterOption[] = [
  { id: 'dof_shallow', label: '背景を大きくぼかす（f/1.8）', promptPhrase: '絞りf/1.8相当の浅い被写界深度で背景を大きく滑らかにぼかす' },
  { id: 'dof_mid', label: 'ほどよくぼかす（f/4）', promptPhrase: '絞りf/4相当で人物にくっきりピントを合わせつつ背景を自然にぼかす' },
  { id: 'dof_deep', label: '背景までくっきり（f/8）', promptPhrase: '絞りf/8相当の深い被写界深度で人物から背景の細部まで鮮明に描写' },
];

export const CHAR_LIGHTINGS: readonly CharacterOption[] = [
  { id: 'clight_front', label: '正面からの均一な光', promptPhrase: '顔に強い影が出ない正面からの均一で柔らかなライティング' },
  { id: 'clight_window', label: '窓辺の斜光（自然光）', promptPhrase: '窓から斜めに差し込む柔らかな自然光と瞳のキャッチライト' },
  { id: 'clight_rim', label: '逆光・リムライト', promptPhrase: '髪や肩の輪郭を美しく縁取る逆光のリムライト' },
  { id: 'clight_dramatic', label: '陰影のあるドラマチック光', promptPhrase: '光と影のコントラストを活かした立体的なスタジオライティング' },
];

export const CHAR_COLOR_TONES: readonly CharacterOption[] = [
  { id: 'tone_natural', label: 'ナチュラル（自然な色味）', promptPhrase: '誇張のない忠実で自然なカラーバランス' },
  { id: 'tone_film', label: 'フィルム写真調', promptPhrase: '淡い粒状感と柔らかい階調のフィルム写真風カラーグレーディング' },
  { id: 'tone_cinematic', label: 'シネマティック（映画風）', promptPhrase: '深みのあるシネマティックなカラーグレーディング' },
  { id: 'tone_bright', label: '透明感・ハイキー', promptPhrase: '明るく透明感のあるクリーンな色調' },
];

// --- プロ向け詳細マスタ（カメラ機材・フィルム銘柄） ---

export const PRO_CAMERA_BODIES: readonly CharacterOption[] = [
  { id: 'cam_medium', label: '中判フィルム（6×7）', promptPhrase: '中判6×7フィルムカメラで撮影した豊かな階調と立体感' },
  { id: 'cam_fullframe', label: 'フルサイズミラーレス', promptPhrase: '最新のフルサイズミラーレスカメラによる高精細な描写' },
  { id: 'cam_fuji', label: 'Fujifilm系（色再現重視）', promptPhrase: 'Fujifilmカメラのような自然で品のあるスキントーンと色再現' },
  { id: 'cam_compact', label: 'スナップ・コンパクトカメラ', promptPhrase: '35mmコンパクトカメラで撮ったような飾らないスナップ写真感' },
];

export const PRO_FILM_STOCKS: readonly CharacterOption[] = [
  { id: 'film_portra', label: 'ポートレートカラー（ISO400）', promptPhrase: '温かみのあるISO400カラーネガフィルム調の柔らかなハイライト' },
  { id: 'film_cinestill', label: 'シネマフィルム調', promptPhrase: '映画用フィルムのような深みのあるシャドウと繊細なハレーション' },
  { id: 'film_bw', label: 'モノクロ銀塩フィルム', promptPhrase: '繊細な粒状感とコントラストのあるモノクロ銀塩フィルム調' },
];

// --- 詳細調整用クイックプリセット（選択＋任意追記） ---

export const DETAIL_PRESETS = {
  hairStyle: [
    '肩までのストレートボブ',
    'ゆるやかなセミロング',
    '清潔感のあるショートカット',
    'ポニーテール',
    '短めのツーブロック',
  ],
  hairColor: [
    'ツヤのある自然な黒髪',
    '落ち着いたダークブラウン',
    '柔らかなアッシュブラウン',
    '明るいミルクティーベージュ',
    '銀髪・ホワイトシルバー',
  ],
  eyeDetail: [
    '落ち着いた濃い茶色の瞳',
    '澄んだダークブラウンの瞳',
    '涼しげな切れ長の目元',
    '明るく優しい丸みのある瞳',
  ],
  skinAndBody: [
    '健康的な自然な肌色',
    '透明感のある明るい肌',
    '自然なそばかすが少しある肌',
  ],
  uniqueTraits: [
    '細い金縁の丸眼鏡',
    '黒縁のスクエア眼鏡',
    'シンプルなシルバーのピアス',
    '左目下の小さなほくろ',
  ],
  outfitDetail: [
    'ネイビーのジャケットに白Tシャツ',
    'ベージュのトレンチコートに黒ニット',
    '白のオックスフォードシャツにチノパン',
    '淡いグレーのパーカーにデニム',
  ],
  accessories: [
    '革製のトートバッグ',
    '温かいコーヒーの紙カップ',
    'シンプルな腕時計',
    'ノートパソコンを抱えている',
  ],
  backgroundText: [
    '午後の光が差し込む静かなカフェの窓際',
    '緑豊かな公園の並木道',
    '都会の洗練されたオフィス街',
    '本棚が並ぶ落ち着いた図書館',
  ],
  textureFidelity: [
    '自然な肌のキメと毛穴の質感',
    '布地の織り目と自然なシワ',
    '1本ずつ繊細に描写された後れ毛',
  ],
  targetedAvoid: [
    '過度な美肌加工やプラスチック肌',
    '不自然なHDRやCGI風の光沢',
    '作られたストック写真風の硬いポーズ',
  ],
} as const;
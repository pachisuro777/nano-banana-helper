import type { VisualCategory, VisualOption } from '../types/prompt';

export const VISUAL_CATEGORY_LABELS: Record<VisualCategory, string> = {
  style: '画風・テイスト',
  mood: '雰囲気・色調',
  camera: 'カメラの距離・アングル',
  lighting: '光・時間帯',
};

export const VISUAL_OPTIONS: readonly VisualOption[] = [
  // --- 1. 画風・テイスト (style) ---
  {
    id: 'style_photo',
    category: 'style',
    label: 'リアルな写真風',
    hint: '一眼レフで撮ったような自然な質感',
    promptPhrase: '一眼レフカメラで撮影したようなリアルな写真調で、自然な質感と細部のディテールを描写',
  },
  {
    id: 'style_anime',
    category: 'style',
    label: 'アニメ・イラスト風',
    hint: '輪郭線がくっきりした鮮やかなアニメ調',
    promptPhrase: '洗練された現代的な日本のアニメイラスト調で、クリーンな線画と鮮やかな彩色',
  },
  {
    id: 'style_watercolor',
    category: 'style',
    label: 'やわらかい水彩画風',
    hint: '温かみのある手描きタッチ',
    promptPhrase: '紙の質感が伝わる柔らかな水彩画タッチで、淡く自然な滲みを活かした表現',
  },
  {
    id: 'style_3d',
    category: 'style',
    label: '立体3D・クレイ風',
    hint: 'ポップで親しみやすい3Dキャラクター調',
    promptPhrase: '滑らかな質感のモダンな3Dレンダリング調で、立体感と親しみやすさのある表現',
  },
  {
    id: 'style_flat',
    category: 'style',
    label: 'フラット・図解風',
    hint: 'ビジネス資料やWebサイト向けのシンプルなベクター調',
    promptPhrase: 'すっきりとしたフラットデザインのベクターイラスト調で、視認性を重視した配色',
  },

  // --- 2. 雰囲気・色調 (mood) ---
  {
    id: 'mood_bright',
    category: 'mood',
    label: '明るく爽やか',
    hint: '清潔感がありポジティブな印象',
    promptPhrase: '明るく爽やかで清潔感のある雰囲気',
  },
  {
    id: 'mood_cozy',
    category: 'mood',
    label: '温かみ・リラックス',
    hint: 'カフェや日常の穏やかな空気感',
    promptPhrase: '暖色系を基調とした温かみと落ち着きのある心地よい雰囲気',
  },
  {
    id: 'mood_cinematic',
    category: 'mood',
    label: '映画風・ドラマチック',
    hint: '深みとコントラストのある印象的な画面',
    promptPhrase: '映画のワンシーンのような深みとコントラストのあるドラマチックな雰囲気',
  },
  {
    id: 'mood_minimal',
    category: 'mood',
    label: 'シンプル・洗練',
    hint: '余白を活かしたモダンで落ち着いた印象',
    promptPhrase: '余白を活かしたミニマルで洗練されたモダンな雰囲気',
  },

  // --- 3. カメラの距離・アングル (camera) ---
  {
    id: 'camera_closeup',
    category: 'camera',
    label: 'アップ（寄り）',
    hint: '表情や商品の細部を大きく見せる',
    promptPhrase: '被写体に寄ったクローズアップ構図で、背景を自然にぼかした描写',
  },
  {
    id: 'camera_medium',
    category: 'camera',
    label: '標準（バストアップ〜全身）',
    hint: '被写体と周囲のバランスが良い定番構図',
    promptPhrase: '被写体と周囲の状況がバランスよく収まる標準的なミディアムショット',
  },
  {
    id: 'camera_wide',
    category: 'camera',
    label: '引き（広角・風景込み）',
    hint: '場所の広がりや世界観をしっかり見せる',
    promptPhrase: '空間の広がりと背景の奥行きを活かした広角のワイドショット',
  },
  {
    id: 'camera_topdown',
    category: 'camera',
    label: '真上から（俯瞰・フラットレイ）',
    hint: '料理・小物・デスク周りの撮影に最適',
    promptPhrase: '真上から見下ろしたトップダウン（フラットレイ）構図',
  },

  // --- 4. 光・時間帯 (lighting) ---
  {
    id: 'light_window',
    category: 'lighting',
    label: '自然な窓辺の光',
    hint: '柔らかく立体感が出る定番の自然光',
    promptPhrase: '窓から差し込む柔らかな自然光が斜めから当たるライティング',
  },
  {
    id: 'light_golden',
    category: 'lighting',
    label: '夕暮れ（ゴールデンアワー）',
    hint: 'オレンジ色の光と長い影で情緒的に',
    promptPhrase: '夕方のゴールデンアワーの温かな斜光と柔らかな逆光',
  },
  {
    id: 'light_studio',
    category: 'lighting',
    label: 'スタジオ照明（くっきり）',
    hint: '商品写真やアイコン向けのムラのない光',
    promptPhrase: '被写体が均一かつ鮮明に見えるスタジオ照明',
  },
  {
    id: 'light_night_neon',
    category: 'lighting',
    label: '夜景・ネオンライト',
    hint: '夜の街並みやサイバー・都会的な演出',
    promptPhrase: '夜の街のネオンや街灯が環境光として反射するライティング',
  },
] as const;
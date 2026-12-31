import type { BuilderState } from '../types/prompt';

export interface SampleTemplate {
  id: string;
  label: string;
  badge: string;
  state: BuilderState;
}

export const SAMPLE_TEMPLATES: readonly SampleTemplate[] = [
  {
    id: 'sample_cafe_photo',
    label: 'カフェの抹茶ラテ',
    badge: '写真風・SNS',
    state: {
      purposeId: 'sns_post',
      subject: 'きめ細かなフォームミルクがのった陶器のカップ入り抹茶ラテと焼きたてのクロワッサン',
      location: '木目の温かみがあるカフェの窓際テーブル',
      action: '朝の光を受けて湯気がうっすら立ち上っている',
      styleId: 'style_photo',
      moodId: 'mood_cozy',
      cameraId: 'camera_topdown',
      lightingId: 'light_window',
      aspectRatio: '1:1',
      textInImage: '',
      extraNotes: '器やクロワッサンの質感を丁寧に描写し、背景の小物はシンプルにまとめる',
    },
  },
  {
    id: 'sample_business_diagram',
    label: '3ステップ業務図解',
    badge: '図解・資料',
    state: {
      purposeId: 'diagram',
      subject: '「1. 企画」「2. 試作」「3. 改善」の3段階を矢印でつないだビジネスフロー図',
      location: '白を基調としたクリーンなスライド背景',
      action: '各ステップに直感的なアイコンを添えて左から右へ整理されている',
      styleId: 'style_flat',
      moodId: 'mood_minimal',
      cameraId: null,
      lightingId: null,
      aspectRatio: '16:9',
      textInImage: '企画 → 試作 → 改善',
      extraNotes: 'アクセントカラーは落ち着いた青（#2563EB）に統一し、余白を十分に確保する',
    },
  },
  {
    id: 'sample_3d_icon',
    label: '3D柴犬アイコン',
    badge: '3D・アイコン',
    state: {
      purposeId: 'icon',
      subject: '丸眼鏡をかけて笑顔でノートパソコンを抱える可愛らしい柴犬のキャラクター',
      location: '淡いパステルブルーのシンプルな無地背景の中央',
      action: '正面を向いて親しみやすく微笑んでいる',
      styleId: 'style_3d',
      moodId: 'mood_bright',
      cameraId: 'camera_closeup',
      lightingId: 'light_studio',
      aspectRatio: '1:1',
      textInImage: '',
      extraNotes: '丸型アイコンに切り抜いても顔が切れないよう、周囲にゆとりを持たせる',
    },
  },
  {
    id: 'sample_sale_poster',
    label: '夏イベント告知',
    badge: '縦長ポスター',
    state: {
      purposeId: 'poster',
      subject: '入道雲と澄み渡った青空を背景に、ひまわり畑の小道が奥へ続く夏の風景',
      location: '海沿いの丘の上',
      action: '爽やかな風が吹いて花びらが揺れている',
      styleId: 'style_anime',
      moodId: 'mood_bright',
      cameraId: 'camera_wide',
      lightingId: 'light_window',
      aspectRatio: '9:16',
      textInImage: 'SUMMER FESTIVAL 2026',
      extraNotes: '上部中央にタイトル文字を見やすい白のゴシック体で配置する',
    },
  },
] as const;
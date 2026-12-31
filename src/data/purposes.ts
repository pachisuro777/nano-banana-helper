import type { PurposePreset } from '../types/prompt';

export const PURPOSE_PRESETS: readonly PurposePreset[] = [
  {
    id: 'sns_post',
    label: 'SNS投稿・アイキャッチ',
    description: 'X・Instagram・ブログ記事の見出し向けに視認性を高めた構成',
    defaultAspectRatio: '1:1',
    promptPrefix: 'SNS投稿用の目を引くアイキャッチ画像',
    contextPhrase: 'SNS投稿用の目を引くアイキャッチ画像',
  },
  {
    id: 'diagram',
    label: '図解・プレゼン資料',
    description: '説明資料やインフォグラフィック向けの整理されたレイアウト',
    defaultAspectRatio: '16:9',
    promptPrefix: 'プレゼン資料や解説に使う、情報が整理された分かりやすい図解イラスト',
    contextPhrase: 'プレゼン資料や解説に使う、情報が整理された分かりやすい図解イラスト',
  },
  {
    id: 'icon',
    label: 'プロフィール・アイコン',
    description: '丸く切り抜かれても中央の被写体が映えるシンプルな構図',
    defaultAspectRatio: '1:1',
    promptPrefix: 'SNSやアプリのアイコンとして使いやすい、中央に被写体を配置したシンプルな画像',
    contextPhrase: 'SNSやアプリのアイコンとして使いやすい、中央に被写体を配置したシンプルな画像',
  },
  {
    id: 'poster',
    label: 'ポスター・縦長バナー',
    description: 'スマホ画面や告知チラシ向けの縦長レイアウト',
    defaultAspectRatio: '9:16',
    promptPrefix: '告知ポスターやスマホ向け縦長バナーとして使えるデザイン性の高い画像',
    contextPhrase: '告知ポスターやスマホ向け縦長バナーとして使えるデザイン性の高い画像',
  },
  {
    id: 'free',
    label: 'フリー作成',
    description: '用途を限定せず自由にシーンを描写',
    defaultAspectRatio: '16:9',
    promptPrefix: '画像',
    contextPhrase: '',
  },
];
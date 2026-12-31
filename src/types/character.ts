import type { AspectRatio } from './prompt';

export type CharacterStyleType = 'photo' | 'anime' | '3d' | 'sheet';

export type BustLineType =
  | 'unspecified'
  | 'slender'
  | 'balanced'
  | 'curvy'
  | 'glamorous';

export interface CharacterOption {
  id: string;
  label: string;
  hint?: string;
  promptPhrase: string;
}

export interface CharacterState {
  // --- 基本属性（拡充版） ---
  styleType: CharacterStyleType;
  gender: string;
  ageGroup: string;
  ethnicityOrSpecies: string; // 国籍・ルーツ・種族
  role: string;               // 職業・役割
  vibe: string;               // 全体の雰囲気・印象
  build: string;              // 体格・身長感
  bustLine?: BustLineType;    // 体型・バストライン（プロポーション）
  faceTypeId: string | null;  // 顔立ち・容姿タイプ
  soloOnly: boolean;

  // --- 基本の見た目・構図 ---
  expressionId: string | null;
  gazeId: string | null;
  framingId: string | null;
  poseId: string | null;
  outfitCategoryId: string | null;
  aspectRatio: AspectRatio;

  // --- 詳細調整：顔・髪・体型 ---
  hairStyle: string;
  hairColor: string;
  eyeDetail: string;
  skinAndBody: string;
  uniqueTraits: string;

  // --- 詳細調整：服装・小物 ---
  outfitDetail: string;
  accessories: string;

  // --- 詳細調整：カメラ・光・色調 ---
  angleId: string | null;
  lensId: string | null;
  dofId: string | null;
  lightingId: string | null;
  colorToneId: string | null;

  // --- 詳細調整：背景・特殊出力 ---
  backgroundMode: 'custom' | 'plain_white' | 'transparent_cutout';
  backgroundText: string;
  turnaroundSheet: boolean;   // 三面図（正面・斜め・横）
  expressionSheet: boolean;   // 表情差分シート（喜怒哀楽）
  naturalSkinPhoto: boolean;
  extraNotes: string;

  // --- 同一キャラ・別シーン展開モード ---
  sameCharacterMode: boolean;
  sceneLocation: string;
  sceneAction: string;
  sceneOutfit: string;

  // --- プロ向け詳細設定 ---
  characterName: string;      // 一貫性維持用のキャラ名
  cameraBodyId: string | null;
  filmStockId: string | null;
  textureFidelity: string;    // 肌・布地・素材の微細質感
  targetedAvoid: string;      // 過度な加工・CGI光沢などの回避指定
}
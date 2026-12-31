import type { AspectRatio } from './prompt';

export type CharacterStyleType = 'photo' | 'anime' | '3d' | 'sheet';

export interface CharacterOption {
  id: string;
  label: string;
  hint?: string;
  promptPhrase: string;
}

export interface CharacterState {
  // --- 基本設定 ---
  styleType: CharacterStyleType;
  gender: string;
  ageGroup: string;
  soloOnly: boolean;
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
  uniqueTraits: string; // 眼鏡、ほくろ、アクセサリー等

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
  turnaroundSheet: boolean; // 三面図（正面・斜め・横）
  naturalSkinPhoto: boolean; // 実写時の過度な加工防止
  extraNotes: string;
}
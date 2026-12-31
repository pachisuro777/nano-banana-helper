import type { ReferenceImageInput } from '../services/geminiImageApi';

export interface AttachedReferenceImage extends ReferenceImageInput {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
}

const DEFAULT_MAX_DIMENSION = 1024;
const DEFAULT_JPEG_QUALITY = 0.85;

/**
 * 選択された画像ファイルを長辺 maxDimension 以下にリサイズし、
 * Gemini API 送信用（Base64）とプレビュー用（dataUrl）のデータへ変換する
 */
export async function resizeImageFile(
  file: File,
  maxDimension: number = DEFAULT_MAX_DIMENSION,
  quality: number = DEFAULT_JPEG_QUALITY
): Promise<AttachedReferenceImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`画像ファイルではありません: ${file.name}`);
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const { width, height } = calculateTargetSize(
      img.naturalWidth,
      img.naturalHeight,
      maxDimension
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('画像の変換コンテキストを取得できませんでした。');
    }

    // 透過PNGをJPEG化する際の黒背景化を防ぐため白で下塗り
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const mimeType = 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, quality);
    const base64Data = extractBase64Payload(dataUrl);

    return {
      id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      mimeType,
      base64Data,
      dataUrl,
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * APIで生成された dataUrl をそのまま参照画像オブジェクトへ変換する
 */
export function dataUrlToAttachedImage(
  dataUrl: string,
  name: string = '生成画像'
): AttachedReferenceImage {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error('有効な画像データURLではありません。');
  }

  const [, mimeType, base64Data] = match;

  return {
    id: `gen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    mimeType,
    base64Data,
    dataUrl,
    width: 0,
    height: 0,
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
    img.src = src;
  });
}

function calculateTargetSize(
  originalWidth: number,
  originalHeight: number,
  maxDimension: number
): { width: number; height: number } {
  if (originalWidth <= maxDimension && originalHeight <= maxDimension) {
    return { width: originalWidth, height: originalHeight };
  }

  if (originalWidth >= originalHeight) {
    const ratio = maxDimension / originalWidth;
    return {
      width: maxDimension,
      height: Math.max(1, Math.round(originalHeight * ratio)),
    };
  }

  const ratio = maxDimension / originalHeight;
  return {
    width: Math.max(1, Math.round(originalWidth * ratio)),
    height: maxDimension,
  };
}

function extractBase64Payload(dataUrl: string): string {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) {
    throw new Error('Base64データの抽出に失敗しました。');
  }
  return dataUrl.slice(commaIndex + 1);
}
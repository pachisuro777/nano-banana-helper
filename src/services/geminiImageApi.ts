import type { AspectRatio } from '../types/prompt';

export type ImageSizeOption = '1K' | '2K';
export type ThinkingLevelOption = 'MINIMAL' | 'MEDIUM' | 'HIGH';

export interface ReferenceImageInput {
  mimeType: string;
  base64Data: string; // data:image/...;base64, を除いた本体
}

export interface GenerateImageParams {
  apiKey: string;
  model?: string;
  prompt: string;
  aspectRatio: AspectRatio;
  imageSize?: ImageSizeOption;
  thinkingLevel?: ThinkingLevelOption;
  referenceImages?: ReferenceImageInput[];
  timeoutMs?: number;
}

export interface GenerateImageResult {
  imageDataUrl: string;
  mimeType: string;
  textNote?: string;
  finishReason?: string;
}

interface GeminiInlineData {
  mimeType?: string;
  mime_type?: string;
  data?: string;
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
  inlineData?: GeminiInlineData;
  inline_data?: GeminiInlineData;
}

interface GeminiCandidate {
  finishReason?: string;
  content?: {
    parts?: GeminiPart[];
  };
}

interface GeminiApiResponse {
  candidates?: GeminiCandidate[];
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

const DEFAULT_MODEL = 'gemini-nano-banana-3';
const DEFAULT_TIMEOUT_MS = 60_000;

/**
 * Gemini 画像生成APIを呼び出す雛形（BYOK・ブラウザ直接実行向け）
 * ※ 実際のエンドポイント仕様・利用可能モデル名は Google AI Studio の最新ドキュメントに合わせて調整してください。
 */
export async function generateImageWithGeminiApi(
  params: GenerateImageParams
): Promise<GenerateImageResult> {
  const {
    apiKey,
    model = DEFAULT_MODEL,
    prompt,
    aspectRatio,
    imageSize = '1K',
    referenceImages = [],
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = params;

  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('APIキーが設定されていません。');
  }
  if (!prompt.trim()) {
    throw new Error('プロンプトが空です。');
  }

  const parts: Array<Record<string, unknown>> = [{ text: prompt.trim() }];

  // 参照画像（差分編集・マルチリファレンス）を添付
  for (const ref of referenceImages) {
    parts.push({
      inlineData: {
        mimeType: ref.mimeType,
        data: ref.base64Data,
      },
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(trimmedKey)}`;

  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          imageConfig: {
            aspectRatio,
            imageSize,
          },
        },
      }),
      signal: controller.signal,
    });

    const data = (await response.json()) as GeminiApiResponse;

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error(
          'APIキーが無効か、アクセス権限（HTTPリファラ制限・課金設定）が不足しています。'
        );
      }
      if (response.status === 429) {
        throw new Error(
          'レート制限または利用上限に達しました。しばらく待ってから再度お試しください。'
        );
      }
      throw new Error(
        data.error?.message ?? `APIリクエストに失敗しました（HTTP ${response.status}）。`
      );
    }

    const candidate = data.candidates?.[0];
    const finishReason = candidate?.finishReason;

    if (finishReason === 'SAFETY' || finishReason === 'IMAGE_SAFETY') {
      throw new Error(
        '安全フィルタにより画像生成がブロックされました。年代・容姿・表現を調整してお試しください。'
      );
    }

    const responseParts = candidate?.content?.parts ?? [];
    let foundImage: { mimeType: string; data: string } | null = null;
    const textNotes: string[] = [];

    for (const part of responseParts) {
      // 思考パートは除外
      if (part.thought) continue;

      const inline = part.inlineData ?? part.inline_data;
      const mimeType = inline?.mimeType ?? inline?.mime_type;
      if (inline?.data && mimeType && mimeType.startsWith('image/')) {
        foundImage = { mimeType, data: inline.data };
      } else if (part.text) {
        textNotes.push(part.text.trim());
      }
    }

    if (!foundImage) {
      throw new Error(
        textNotes.length > 0
          ? `画像が返却されませんでした。応答: ${textNotes.join(' / ')}`
          : '画像データを含む応答が返却されませんでした。'
      );
    }

    return {
      imageDataUrl: `data:${foundImage.mimeType};base64,${foundImage.data}`,
      mimeType: foundImage.mimeType,
      textNote: textNotes.length > 0 ? textNotes.join('\n') : undefined,
      finishReason,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(
        '生成がタイムアウトしました。時間をおいて再度お試しください。'
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timerId);
  }
}
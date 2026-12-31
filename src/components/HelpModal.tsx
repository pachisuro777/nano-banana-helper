import { useEffect, useRef } from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 開く前にフォーカスしていた要素を保持
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // 背面スクロールを抑止
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 閉じるボタンへ初期フォーカス
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      // 閉じた後に元のトリガーボタンへフォーカスを戻す
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="help-modal-title">使い方・Nano Banana のコツ</h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="閉じる"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <section className="help-section">
            <h3>基本の3ステップ</h3>
            <ol>
              <li>
                左のフォームで用途・内容・テイストを選ぶ（まずは「お試しサンプル」も便利です）。
              </li>
              <li>
                右側に自動生成されたプロンプトを「プロンプトをコピー」でコピーする。
              </li>
              <li>
                「Geminiを開いて貼り付ける」を押し、そのまま送信して画像を生成する。
              </li>
            </ol>
          </section>

          <section className="help-section">
            <h3>人物・キャラクター運用（フェーズ2機能）</h3>
            <ul>
              <li>
                <strong>同一キャラ・別シーン展開：</strong>最初に生成したキャラクター画像をGeminiに添付し、「作成モードの選択」で<strong>同一キャラ・別シーン展開</strong>を選ぶと、顔立ちや髪型を維持したまま場所・行動・服装だけを変えやすくなります。
              </li>
              <li>
                <strong>三面図／表情差分シート：</strong>三面図（正面・斜め・横）や表情差分シート（喜怒哀楽の4分割）をONにすると、それぞれに適した構図と比率へ自動で調整されます。
              </li>
            </ul>
          </section>

          <section className="help-section">
            <h3>構図・色・文字・合成の応用（フェーズ3機能）</h3>
            <ul>
              <li>
                <strong>空間レイヤー（奥行き指定）：</strong>新規作成ビルダーの詳細オプションから「背景（奥）→中景→前景（手前）」の順に入力すると、複雑なシーンでも奥行きや配置が安定しやすくなります。
              </li>
              <li>
                <strong>HEXカラー指定・文字デザイン：</strong>カラーピッカーを有効にすると「メイン色・アクセント色」をカラーコードで統一できます。文字入れ欄に入力すると、配置位置と書体デザインの選択欄が表示されます。
              </li>
              <li>
                <strong>複数画像の合成（マルチリファレンス）：</strong>「差分編集・合成」タブで<strong>複数画像の合成・役割指定</strong>を選び、Geminiへ添付する順番どおりに「画像1＝人物、画像2＝背景」のように役割を割り当てて送信してください。
              </li>
            </ul>
          </section>

          <section className="help-section">
            <h3>狙い通りの画像を出すコツ</h3>
            <ul>
              <li>
                <strong>肯定表現で書く：</strong>「人がいない」ではなく「誰もいない静かな」のように、描いてほしい状態を書くと安定します。
              </li>
              <li>
                <strong>修正は1回1つに絞る：</strong>生成後の調整は「差分編集」タブを使い、「残す要素」と「変える要素（1点）」を明確に分けると崩れにくくなります。
              </li>
              <li>
                <strong>カメラ・光の指定を活用：</strong>人物や写真風では「85mm」「窓辺の斜光」「f/1.8」などを選ぶと一気にプロ品質に近づきます。
              </li>
            </ul>
          </section>

          <section className="help-section">
            <h3>ガイドライン違反（ブロック）が出たとき</h3>
            <ul>
              <li>
                <strong>新しいチャットで試す：</strong>一度ブロックされたチャットには文脈が残るため、修正後は必ず新しいチャットを開いてください。
              </li>
              <li>
                <strong>実写×10代以下を避ける：</strong>実写ポートレートで「子ども・10代・学生・童顔」を組み合わせると安全フィルタに誤検知されやすくなります。20代以上またはイラスト調へ切り替えてください。
              </li>
              <li>
                <strong>実在の著名人名は使わない：</strong>キャラクター識別名には架空の名前を使用してください。
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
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
              <li>左のフォームで用途・内容・テイストを選ぶ（まずは「お試しサンプル」も便利です）。</li>
              <li>右側に自動生成されたプロンプトを「プロンプトをコピー」でコピーする。</li>
              <li>「Geminiを開いて貼り付ける」を押し、そのまま送信して画像を生成する。</li>
            </ol>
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
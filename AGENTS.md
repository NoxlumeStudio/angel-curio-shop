# AGENTS.md — 継続開発・保守ガイドライン（天使の珍品商）

このリポジトリを今後改修する開発者・AIエージェント向けの設計規約と保守ルールです。

---

## 1. 絶対に変えてはいけない設計原則

1. **ブラウザ版とPWA版の単一コードベース維持**
   - ブラウザ版とアプリ版でファイルを分岐させないこと。`index.html` → `desktop-game.html`（1920×1080統一スケーリング）の構成を維持する。
2. **GitHub Pages サブディレクトリ互換（相対パス必須）**
   - `index.html`, `desktop-game.html`, `manifest.webmanifest`, `sw.js`, `pwa-manager.js` 内のパスは必ず相対パス（`./...`）を使用する。ルート絶対パス（`/...`）はサブディレクトリ公開（`https://<user>.github.io/<repo>/`）で壊れるため禁止。
3. **キャッシュ隔離とセーブデータ保護**
   - `sw.js` の `CACHE_PREFIX`（`angel-curio-shop-pwa-`）を変更・緩和しないこと。他作品のキャッシュを削除しないよう、削除対象は必ず `name.startsWith(CACHE_PREFIX)` に限定する。
   - `sw.js` やアップデート処理から `localStorage` を削除・初期化しないこと。
   - 既存セーブキー一覧（互換維持必須）:
     - `angel-curio-shop-v02`（90日版メインセーブ）
     - `angel-curio-shop-v01`（旧30日版セーブ）
     - `angel-curio-shop-bgm-settings-v1`（BGM設定）
     - `angel-curio-shop-se-settings-v1`（SE設定）
     - `angel-curio-shop-guide-seen-v2`（遊び方表示済みフラグ）
4. **既存フルスクリーン機能とスマホPWA画面制御の維持**
   - **PCブラウザ版 / PC PWA版 / スマホブラウザ版**: タイトル画面のフルスクリーンボタン（`#fs-toggle-btn`）およびゲーム内「⚙ 設定」モーダルのフルスクリーン切り替えを維持する。
   - **スマホPWA版（`isSmartphone && isStandalone`）**: フルスクリーンボタンを非表示にし、専用レーンや余白も一切残さない（`laneHeight = 0`）。縦画面時は「端末を横向きにしてください」の案内を表示し、対応端末では横画面ロックを安全に試行する。
   - ゲームプレイ画面・ノベル画面では外側のフルスクリーンボタンやインストールボタンを出さず、100%の画面領域を確保する。
5. **プレイ中の強制リロード禁止**
   - `sw.js` の `install` 内で無条件の `self.skipWaiting()` を呼ばないこと。更新適用はタイトル画面などの安全なタイミングでのみ `SKIP_WAITING` メッセージ経由で実行する。

---

## 2. ファイル変更・素材追加時の必須作業

ゲームロジック・UI・画像・音声を修正または追加したら、**必ず以下を実行して `sw.js` と `pwa-version.json` を同期する**こと。

```bash
npm run pwa:sync
```

- `scripts/sync-pwa.mjs` はルートの `.js` / `.css` および `assets/**` 配下の画像・音声を自動検出します。
- `sw.js` の `/* PWA_AUTO_SYNC_START */` 〜 `/* PWA_AUTO_SYNC_END */` ブロックは自動生成領域のため、手動編集しないでください。
- 確認コマンド:
  ```bash
  npm run build
  npm run lint
  ```

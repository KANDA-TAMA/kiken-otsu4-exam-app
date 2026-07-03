# 危険物取扱者 乙種第4類（乙4）過去問学習アプリ

## このプロジェクトについて
- 多摩興産の従業員向け「乙4（引火性液体）」資格試験の学習アプリ。
- **甲種火薬類取扱保安責任者試験アプリ**（`../甲種火薬類取扱保安責任者試験アプリ`、GitHub: KANDA-TAMA/kayaku-exam-app）を丸ごとコピーしたテンプレートから出発している。
- アーキテクチャ（Vite + React SPA、localStorage 保存、ID/パスワードログイン、GitHub Pages + Vercel デプロイ）は実績のある甲種アプリと同一。**構造は変えず、中身を乙4用に差し替える**方針。

## 乙4試験の仕様（甲種との違い）
| 項目 | 甲種火薬類（コピー元） | 乙4（このアプリ） |
|---|---|---|
| 出題形式 | 六肢択一 | **五肢択一** |
| 科目 | 法令＋一般火薬学の2科目 | **3科目**: ①危険物に関する法令15問 ②基礎的な物理学・化学10問 ③危険物の性質と火災予防・消火方法10問 |
| 合計問題数 | 40問 | **35問** |
| 合格基準 | 各科目60%以上 | **各科目60%以上**（法令9問/物化6問/性消6問以上） |
| 試験時間 | - | 2時間 |
| 試験日 | 2026-10-25 固定（ハードコード） | **未定・複数回実施 → アプリ内でユーザーが試験日を入力設定できる機能を実装する** |

## 改修タスク（新セッションでやること）
1. **問題データ作成** `src/data/questions.js` — 乙4の過去問・公表例題をベースに5択形式で作成。科目キーは `law`（法令）/ `physchem`(物理・化学) / `properties`(性質・消火) の3つに再設計。カテゴリ分類も乙4向けに作り直す。ふりがな `{漢字|ふりがな}` 記法は流用可（`src/utils/furigana.jsx` が変換）。
2. **科目・カテゴリ定義** — `questions.js` 内の `YEARS` / `SUBJECTS` / `CATEGORIES` を乙4用に書き換え（3科目対応）。
3. **合否判定ロジック** — `useStorage.js` の `recordExamRound` と結果表示が2科目（law/sci）前提なので3科目対応に改修。
4. **ブランディング** — タイトル・ログイン画面（`LoginScreen.jsx`）・ヘッダー（`App.jsx`）の「甲種火薬類取扱保安責任者」を「危険物取扱者 乙種第4類」に差し替え。
5. **localStorage キー変更（重要）** — `src/hooks/useStorage.js` の `kayaku_exam_*` プレフィックスを `kiken_otsu4_*` に変更すること。**GitHub Pages では両アプリが同一オリジン（kanda-tama.github.io）になるため、変更しないと甲種アプリの学習データと衝突する。**
6. **選択肢6→5** — QuizEngine は choices 配列を動的に描画するため、データ側を5択にすれば基本対応可。ラベル表示（1〜6）などのハードコードがないか確認。
7. **試験日設定機能（新規実装）** — 乙4は年複数回実施で受験日が人によって異なるため、ハードコード（2026-10-25）をやめ、**アプリ内で試験日を入力・変更できる**ようにする。
   - 保存先: 各ユーザーの localStorage データ（`settings.examDate`）。user1/user2 で別々の試験日を設定できること。
   - 設定UI: ダッシュボードまたは学習計画ページに日付入力（`<input type="date">`）を配置。
   - 未設定時: カウントダウンは「試験日を設定してください」と表示し、設定を促す。
   - カウントダウン（Dashboard）と学習計画のペース計算（StudyPlan）の両方が設定値を参照するよう改修する。
8. **デプロイ** — 新 GitHub リポジトリ `kiken-otsu4-exam-app` を作成して push（`.github/workflows/deploy.yml` は流用可、GitHub Pages を Actions ソースで有効化）。Vercel は `vercel project add kiken-otsu4-exam-app` → `vercel link --yes --project kiken-otsu4-exam-app` → `vercel --prod`。アカウントは既存（GitHub: KANDA-TAMA / Vercel: kanda-tamas-projects）。

## ログイン仕様（甲種と同じ・流用）
- 事前登録アカウント: `user1` / `1234`、`user2` / `1234`（実利用者2名）、`guest`（パスワード不要・体験用）
- 定義場所: `src/hooks/useStorage.js` の `DEFAULT_ACCOUNTS`
- 甲種アプリからの移行ロジック（`migrateOldData`）は**このアプリでは不要なので削除してよい**（新規アプリのため旧データが存在しない）。

## 運用ルール（憲章準拠）
- 既存の電子データは変更・削除しない。このフォルダ内は全て AI 作成物なので編集可。
- コピー元の甲種アプリフォルダ（`../甲種火薬類取扱保安責任者試験アプリ`）には**触らない**。
- ビルド: `npm run build`（Windows で exit code 127 が出ても dist が生成されていれば成功。`rm -rf dist` してから再ビルドすると確実）。
- 動作確認: `npx vite --port 5175` などで dev サーバーを起動して Chrome で確認。

## 参考（甲種アプリの本番環境）
- Vercel: https://kayaku-exam-app.vercel.app/
- GitHub Pages: https://kanda-tama.github.io/kayaku-exam-app/
- リポジトリ: https://github.com/KANDA-TAMA/kayaku-exam-app

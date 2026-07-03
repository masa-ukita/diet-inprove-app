# 食生活改善アプリ (MVP)

Next.js + TypeScript + Supabase + Claude(Anthropic API)による食生活改善アプリです。
食事の写真をアップロードするとAIが料理名・食材・カロリー・栄養素を解析し、体重・目標体重から
算出した目安カロリーと比較して、超過分を消費するための運動メニューを提案します。

スマートフォンから複数人で使えるように公開(デプロイ)する手順は [DEPLOY.md](./DEPLOY.md) を参照してください。

## 機能 (MVP)

- メール/パスワードによるログイン・サインアップ (Supabase Auth)
- 食事写真のアップロード＋AI解析(料理名・食材・カロリー・PFC・不足栄養素・提案食品)
- AI解析結果の手動修正・保存
- 身長・体重・目標体重・年齢・性別・活動レベルの登録、BMI自動計算
- 体重履歴の記録とグラフ表示
- 摂取カロリーが目安を超えた場合の運動メニュー提案(軽め/標準/しっかり の3パターン)

## セットアップ手順

### 1. 依存関係のインストール

このリポジトリには `node_modules` は含まれていません。Node.js (18以上推奨) がインストールされた環境で以下を実行してください。

```bash
cd diet-improve-app
npm install
```

### 2. Supabaseプロジェクトの作成

1. https://supabase.com でプロジェクトを新規作成します。
2. プロジェクトの `Settings > API` から以下を控えます。
   - Project URL
   - `anon` `public` キー
3. `Settings > Database` の接続情報は今回のMVPでは直接使用しません(SQL EditorからDDLを実行するため)。

### 3. データベーススキーマの適用

Supabaseダッシュボードの **SQL Editor** を開き、`supabase/schema.sql` の内容をそのまま貼り付けて実行してください。
以下が作成されます。

- `profiles` / `weight_logs` / `meals` テーブルとRLS(Row Level Security)ポリシー
- `meal-photos` という非公開のStorageバケットと、そのRLSポリシー

> RLSにより、各ユーザーは自分のデータのみ読み書きできます。

### 4. Anthropic APIキーの発行

https://console.anthropic.com でAPIキーを発行してください。食事写真の解析(Vision + 構造化出力)に
`claude-opus-4-8` モデルを使用します。

### 5. 環境変数の設定

`.env.local.example` を `.env.local` にコピーし、値を埋めてください。

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
```

### 6. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 を開くとログイン画面が表示されます。サインアップ後、Supabaseの認証設定で
メール確認を無効化している場合はすぐにログインできます(有効な場合は確認メール内のリンクを開いてください)。

初回ログイン後は `プロフィール` タブから身長・体重・目標体重・年齢・性別・活動レベルを登録してください。
これをもとに目安摂取カロリーとPFCバランス、運動提案が計算されます。

### 7. ビルド確認

```bash
npm run build
```

## ディレクトリ構成

```
src/
  app/
    login/                ログイン・サインアップ
    (protected)/           認証必須の画面(ダッシュボード/食事/体重/プロフィール)
    api/                   Route Handlers (meals, weight, profile)
  components/               UIコンポーネント
  lib/
    supabase/               Supabaseクライアント(ブラウザ/サーバー)
    nutrition.ts            カロリー・PFC・運動提案の計算ロジック
    anthropic.ts             Claude Visionによる食事解析
    image.ts                 アップロード画像のクライアント側リサイズ
    types.ts                  共通の型定義
supabase/
  schema.sql                テーブル・RLS・Storageポリシー定義
```

## 補足・既知の制約 (MVP)

- カロリー計算は Mifflin-St Jeor式のBMR × 活動係数(TDEE)をベースに、目標体重との差に応じて
  ±のカロリー調整を行う簡易ロジックです。医療的なアドバイスではありません。
- AI解析結果はあくまで概算です。ユーザーが手動で修正・保存できます。
- 本セッションではクラウド上のSupabase/Anthropicに接続してのE2E動作確認は行っていません。
  上記手順に沿ってご自身の環境でセットアップの上、動作確認をお願いします(`npm install` /
  `npm run build` はローカルのNode.js v24環境で実行し、型エラー・ビルドエラーがないことは確認済みです)。
- Next.jsは `14.2.35` に固定しています。`npm audit` では中〜高深刻度の指摘が一部残っていますが、
  最も重大だったmiddleware認証バイパスの脆弱性は14.2.25で修正済みです。残りを解消するには
  Next.js 16系へのメジャーアップグレード(Dynamic API・`params`/`cookies()`の非同期化などの
  破壊的変更を伴う)が必要なため、MVPの範囲では見送っています。本番運用に進める際は
  `npm audit` を再確認し、Next.js 15/16への移行を検討してください。

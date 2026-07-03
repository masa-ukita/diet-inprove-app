# デプロイ手順 (Vercel + Supabase)

このアプリを家族・友人がスマートフォンから使えるようにするための手順です。
無料の範囲で完結します。所要時間の目安は15〜20分です。

前提: PCでの動作確認は完了しており、Supabaseプロジェクトの作成・`schema.sql`の適用・
`.env.local`の設定は済んでいるものとします(未実施の場合は`README.md`を先にご覧ください)。

---

## 1. GitHubにコードを置く

Vercelは基本的にGitHub(またはGitLab/Bitbucket)上のリポジトリからデプロイします。

1. https://github.com にアクセスし、アカウントをお持ちでなければ作成してください。
2. 右上の「+」→「New repository」から新しいリポジトリを作成します。
   - Repository name: `diet-improve-app` など任意の名前
   - Public / Private: どちらでも構いません(**Private推奨** — コード自体は公開したくない場合)
   - 「Add a README file」などのチェックは**入れない**でください(既にファイルがあるため)
3. 作成後に表示される「…or push an existing repository from the command line」の
   リポジトリURL(例: `https://github.com/あなたのアカウント/diet-improve-app.git`)を控えます。
4. このプロジェクトのフォルダでターミナル(PowerShell)を開き、以下を実行してください。

   ```powershell
   cd "diet-improve-appのパス"
   git remote add origin https://github.com/あなたのアカウント/diet-improve-app.git
   git branch -M main
   git push -u origin main
   ```

   初回pushではGitHubのログイン画面がブラウザで開きます。指示に従ってログインしてください。

> 私(Claude)の側でもGitHubリポジトリのURLを教えていただければ、`git remote add`と`git push`を
> 代わりに実行できます。その場合、初回pushでブラウザ認証が開くのでご自身で完了させてください。

---

## 2. Vercelでデプロイする

1. https://vercel.com にアクセスし、「Continue with GitHub」でGitHubアカウントを使って登録・ログインします。
2. ダッシュボードで「Add New...」→「Project」を選択します。
3. 先ほど作成したGitHubリポジトリ(`diet-improve-app`)を選び「Import」します。
4. 「Configure Project」画面で **Environment Variables** に以下の3つを追加します
   (`.env.local`と同じ値を入力してください)。

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | SupabaseプロジェクトのURL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabaseのanon public キー |
   | `ANTHROPIC_API_KEY` | Anthropic APIキー |

5. 「Deploy」ボタンを押します。2〜3分でビルドが完了し、
   `https://diet-improve-app-xxxx.vercel.app` のようなURLが発行されます。

---

## 3. Supabase側のURL設定を本番URLに合わせる

サインアップ時の確認メールのリンク先が正しく動くようにするため、Supabaseダッシュボードで
本番URLを登録します。

1. Supabaseダッシュボード → 対象プロジェクト → **Authentication** → **URL Configuration** を開きます。
2. **Site URL** を、Vercelで発行されたURL(例: `https://diet-improve-app-xxxx.vercel.app`)に変更します。
3. **Redirect URLs** に同じURL(`https://diet-improve-app-xxxx.vercel.app/**`)を追加します。
4. 「Email Auth」の設定はデフォルトのまま(**Confirm email が有効**)にしておくと、
   メール確認をした人だけが利用できるため、限られたメンバーだけでの利用に適しています。

> 独自ドメインをVercelに設定した場合は、そのドメインも上記に追加してください。

---

## 4. 動作確認・共有

1. 発行されたURL(`https://xxxx.vercel.app`)にスマートフォンのブラウザでアクセスします。
2. サインアップ→確認メールのリンクをタップ→ログイン→プロフィール登録の流れを確認してください。
3. 家族・友人にはこのURLを共有するだけで、それぞれ自分のアカウントでサインアップして
   使い始めることができます(データはユーザーごとに分離されます)。
4. ホーム画面に追加すると、アプリのように使えます。
   - iPhone(Safari): 共有ボタン →「ホーム画面に追加」
   - Android(Chrome): メニュー →「ホーム画面に追加」/「アプリをインストール」

---

## 5. 今後の更新方法

コードを修正した後、以下でGitHubにpushするだけでVercelが自動的に再デプロイします。

```powershell
git add -A
git commit -m "変更内容"
git push
```

---

## 補足

- 無料枠(Vercel Hobby, Supabase Free)の範囲であれば費用はかかりませんが、
  Anthropic APIは従量課金です。想定人数・利用頻度に応じて使用量をご確認ください。
- より厳密にメンバーを限定したい場合は、Supabaseの Authentication → Users から
  管理者が直接ユーザーを作成し、一般のサインアップ自体を無効化する運用も可能です。

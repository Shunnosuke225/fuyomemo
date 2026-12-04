# ふよふよメモ

ジャンルごとに色分けされたメモが、ふわふわ浮かんで集まるメモアプリ。スマホと PC で同期します。

- 保存・同期・ファイル置き場: Supabase（無料プラン、カード登録なし）
- X のポストの本文と画像: FxTwitter の公開 API で取得
- ジャンル自動判定・期限の読み取り: 端末内の判定 + 自分の Gemini API キー（無料枠）
- リマインダー: メモから Google カレンダーの予定を作成
- Android ではホーム画面に追加すると、X などの「共有」から直接メモに送れます

## セットアップ（最初の1回だけ）

### 1. Supabase
1. https://supabase.com で無料アカウントを作り、「New project」を作る（リージョンは Tokyo がおすすめ）。
2. 左メニュー **SQL Editor** を開き、`supabase-setup.sql` の中身を全部貼って **Run**。
3. **Authentication → Sign In / Providers → Email** で「Confirm email」をオフにすると、登録してすぐ使えます（オンのままなら確認メールのリンクを開いてからログイン）。
4. **Authentication → URL Configuration** の Site URL を、公開したアプリの URL（下の 2. のもの）にする。
5. **Project Settings → API** の「Project URL」と「anon public」キーを控える。

### 2. 公開（GitHub Pages）
1. このフォルダを GitHub のリポジトリに push。
2. リポジトリの **Settings → Pages** で「Deploy from a branch」→ `main` / `/(root)` を選ぶ。
3. 数分後 `https://<ユーザー名>.github.io/<リポジトリ名>/` で開けます。

### 3. アプリ
1. 開くと Supabase の URL とキーを聞かれるので貼る（`config.js` に書いておけば聞かれません。anon キーは公開して大丈夫な鍵です）。
2. 「はじめて使う（登録）」でメールアドレスとパスワードを登録 → ログイン。スマホでも同じアカウントでログイン。
3. 右上の歯車 → Gemini API キーを貼る（https://aistudio.google.com/apikey で無料作成）。**そのプロジェクトに請求先アカウント（支払い方法）をつながないこと**。つながなければ料金は発生しません。
4. スマホはブラウザのメニューから「ホーム画面に追加」。

### アップデート時の追加SQL（タイトル・ゴミ箱）
以前に `supabase-setup.sql` を実行した人は、SQL Editor でこれも1回実行してください。
```sql
alter table public.memos add column if not exists title text;
alter table public.memos add column if not exists deleted_at timestamptz;
```

## 使い方
- メモの丸を引っぱってジャンルの丸に近づけると、そのジャンルへ移せます。右下の赤いゴミ箱に入れると、7日間ゴミ箱に残ってから自動で完全に消えます（設定 → ゴミ箱から戻せます）。
- タイトルは保存時に Gemini が付けます。今あるメモには 設定 →「タイトルをAIで付ける」。メモを開いてタイトルをタップすると手で直せます。
- 入力欄の上のジャンルはメモが多い順。横スワイプで全部見られます。右端「+ ジャンル」で追加。
- 「自動」を選んだまま保存すると、まず端末内で判定して保存し、そのあと Gemini が見直して必要ならジャンルと期限を直します。
- 「12/31まで」「明日」「月末」などや、X ポスト内の「〜まで」「期間限定」を期限として拾います。期限つきのメモは丸が光り、右上「期限」から一覧できます。
- メモを開いて「Google カレンダーに登録」で通知を設定できます。
- 地図はドラッグで移動、ピンチ／ホイールで拡大、ダブルクリックで全体表示。丸を引っぱって動かすこともできます。

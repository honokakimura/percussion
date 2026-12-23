# 技術引き継ぎ資料

このアプリの管理を引き継ぐ、Git や Web 開発がわかる人向けの資料です。

**前任者の Vercel や Neon のアカウントは引き継ぎません。** コードをコピーして自分のアカウントで新しくデプロイし、バックアップファイルからデータを移します。

## 受け取るもの

- このリポジトリ: https://github.com/honokakimura/percussion
- 最新のバックアップファイル `percussion-backup-日付.json`（部の共有フォルダにあります）

バックアップが古いときは、今のサイトの「楽器の管理」の一番下からダウンロードし直してください。

## 構成

| 役割 | 使っているもの |
|---|---|
| 画面と API | Next.js 16（App Router）、React 19、TypeScript、Tailwind CSS 4 |
| 画面の状態管理 | Zustand（`store/useStore.ts`） |
| データベース | PostgreSQL（Neon）、Prisma 6 |
| 公開先 | Vercel（`main` ブランチが本番） |

必要な環境変数は `DATABASE_URL` だけです。

曲、楽器、連動ルール、常時運搬セットは**データベースにだけ**あります。コードをコピーしても付いてきません。

## 新しくデプロイする手順

Node.js 20 以上、Git、GitHub・Vercel・Neon のアカウントが必要です。画面の名前は変わることがあるので、違っていたら各サービスの公式ドキュメントを見てください。

### 1. コードをコピーする

GitHub でこのリポジトリを Fork し、手元に clone します。

```bash
git clone https://github.com/<自分のアカウント>/percussion.git
cd percussion
```

### 2. データベースを作る

Neon で新しいプロジェクトを作り、接続文字列（`postgresql://` で始まるもの）をコピーします。clone したフォルダの直下に `.env` を作り、貼り付けます。

```env
DATABASE_URL="postgresql://..."
```

接続文字列にはパスワードが含まれます。`.env` は Git に入らない設定なので、そのままコミットせずに使ってください。

### 3. テーブルを作り、データを移す

```bash
npm install
npm run db:push
npm run db:restore -- percussion-backup-2027-03-01.json
```

- ファイル名は実際のバックアップファイルのパスに置き換えます。
- `db:restore` の前に `db:seed` は実行しません。`db:seed` は、バックアップがないときに初期の楽器と連動ルールを入れるためのものです。
- `db:restore` は、データベースにすでにデータがあると中止します。`--replace` を付けると**今あるデータを全部消して**入れ替えます。表示される「読み込み先」が新しいデータベースか、必ず確認してください。

### 4. 手元で確認する

```bash
npm run dev
```

http://localhost:3000 を開き、曲と楽器が今のサイトと同じように出ることを確認します。

### 5. Vercel に公開する

1. Vercel で新しいプロジェクトを作り、Fork したリポジトリを選びます。
2. 環境変数 `DATABASE_URL` に、手順 2 の接続文字列を設定します。
3. デプロイします。

### 6. 切り替える

1. 新しい URL で、曲の追加と削除、申請文のコピーを試します。
2. 手順 3 のあとに今のサイトで編集があれば、バックアップを取り直し、`--replace` を付けて復元します。
3. 部内に新しい URL を知らせ、使い方ガイドの URL と連絡先を書き換えます。
4. 前任者に連絡し、古いサイトを止めてもらいます。

## コードを変更する

`main` に push すると本番に反映されます。別のブランチで作業し、`npm run lint` と `npm run build` を確認してからマージしてください。

**`.env` の接続先が本番のデータベースだと、手元での編集や `db:push`、`db:reset` も本番に効きます。** 開発用のデータベースを別に用意してください。`db:reset` は全データを消します。

| 変えたいもの | 場所 |
|---|---|
| 申請文の末尾（所有者、運搬経路など） | `types/index.ts` の `TRANSPORT_FOOTER` |
| 申請文の本文の形 | `components/views/GenerateView.tsx` の `generateMessage` |
| 楽器のカテゴリ | `types/index.ts` の `InstrumentCategory` と `INSTRUMENT_CATEGORIES` |
| 画面 | `app/page.tsx`、`components/views/` |
| API | `app/api/` |
| テーブルの構造 | `prisma/schema.prisma`（変更後に `npm run db:push`） |
| バックアップと復元 | `lib/backup.ts`、`app/api/backup/route.ts`、`prisma/restore.ts` |

テーブルの構造を変えたら、バックアップと復元のコードも合わせて直してください。列を追加するときは、**先に本番のデータベースへ反映してから**コードを公開します。逆にすると、公開した直後に曲が表示されなくなります。

## 知っておくこと

- **ログイン機能がありません。** URL を知っている人は誰でもデータを見て、編集、削除できます。個人情報は登録しないでください。
- 常時運搬セットは、`Song` テーブルに `__system_always_carry__` という特別な名前の曲として保存されています（`lib/constants.ts`）。
- 曲の削除は2段階です。アーカイブすると `Song.archivedAt` に日時が入り、アーカイブ済みの曲だけ完全に削除できます。
- 曲と連動ルールは、楽器を ID ではなく名前で参照しています。データベースで楽器名を直接変えると対応が切れるので、画面から変更してください。
- Next.js 16 は古い版と書き方が違うところがあります。AI に書かせるときは `AGENTS.md` も読ませてください。

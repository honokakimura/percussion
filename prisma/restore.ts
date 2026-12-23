// バックアップファイルをデータベースに読み込む。
//   npm run db:restore -- percussion-backup-2027-03-01.json
// すでにデータがある場合は止まる。全部消して入れ替えるときだけ --replace を付ける。
import "dotenv/config";
import { readFileSync } from "node:fs";
import { Prisma, PrismaClient } from "@prisma/client";
import { BACKUP_VERSION, BackupFile } from "../lib/backup";

function readBackup(path: string): BackupFile {
    const data = JSON.parse(readFileSync(path, "utf8")) as BackupFile;
    if (
        data.app !== "percussion" ||
        data.version !== BACKUP_VERSION ||
        !Array.isArray(data.songs) ||
        !Array.isArray(data.instruments) ||
        !Array.isArray(data.dependencies)
    ) {
        throw new Error("このアプリのバックアップファイルではないか、対応していない形式です。");
    }
    return data;
}

async function main() {
    const args = process.argv.slice(2);
    const replace = args.includes("--replace");
    const path = args.find((a) => !a.startsWith("--"));
    if (!path) throw new Error("使い方: npm run db:restore -- <バックアップファイル> [--replace]");

    const backup = readBackup(path);
    const prisma = new PrismaClient();
    try {
        console.log(`読み込み先: ${new URL(process.env.DATABASE_URL ?? "").host}`);
        await prisma.$transaction(async (tx) => {
            const existing =
                (await tx.song.count()) +
                (await tx.instrument.count()) +
                (await tx.instrumentDependency.count());
            if (existing > 0 && !replace) {
                throw new Error(
                    `データベースにすでに ${existing} 件のデータがあるため中止しました。` +
                    "今あるデータを全部消して入れ替える場合だけ --replace を付けてください。"
                );
            }
            await tx.song.deleteMany();
            await tx.instrumentDependency.deleteMany();
            await tx.instrument.deleteMany();
            await tx.instrument.createMany({ data: backup.instruments });
            await tx.instrumentDependency.createMany({
                data: backup.dependencies.map((d) => ({
                    ...d,
                    targetItems: d.targetItems as Prisma.InputJsonValue,
                })),
            });
            await tx.song.createMany({
                data: backup.songs.map((s) => ({
                    ...s,
                    instruments: s.instruments as Prisma.InputJsonValue,
                })),
            });
        }, { timeout: 60000 });
        console.log(
            `復元しました: 曲データ ${backup.songs.length} 件（常時運搬セットを含む） / ` +
            `楽器 ${backup.instruments.length} 件 / 連動ルール ${backup.dependencies.length} 件`
        );
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
});

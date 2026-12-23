import type { InstrumentDependency, Instrument, Song } from "@prisma/client";

export const BACKUP_VERSION = 1;

// サイトの「バックアップをダウンロード」で保存し、prisma/restore.ts で読み込むファイルの形式。
// 常時運搬セットは songs の中に特別な名前（ALWAYS_CARRY_SONG_NAME）の曲として含まれる。
export interface BackupFile {
    app: "percussion";
    version: number;
    exportedAt: string;
    // archivedAt はアーカイブ機能より前のバックアップには無い
    songs: (Pick<Song, "id" | "name" | "instruments" | "createdAt"> & Partial<Pick<Song, "archivedAt">>)[];
    instruments: Instrument[];
    dependencies: InstrumentDependency[];
}

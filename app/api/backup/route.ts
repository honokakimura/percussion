import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BACKUP_VERSION, BackupFile } from "@/lib/backup";

// リクエストごとに最新のデータを返す（ビルド時に固定させない）
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const [songs, instruments, dependencies] = await prisma.$transaction([
            prisma.song.findMany({
                select: { id: true, name: true, instruments: true, createdAt: true, archivedAt: true },
                orderBy: { createdAt: "asc" },
            }),
            prisma.instrument.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] }),
            prisma.instrumentDependency.findMany({ orderBy: { id: "asc" } }),
        ]);
        const backup: BackupFile = {
            app: "percussion",
            version: BACKUP_VERSION,
            exportedAt: new Date().toISOString(),
            songs,
            instruments,
            dependencies,
        };
        return NextResponse.json(backup);
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to create backup" }, { status: 500 });
    }
}

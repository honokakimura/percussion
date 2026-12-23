import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Song } from "@/types";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, instruments } = body as { name: string; instruments: Song["instruments"] };
    if (!name?.trim()) {
      return NextResponse.json({ error: "曲名は必須です" }, { status: 400 });
    }
    const song = await prisma.song.update({
      where: { id },
      data: { name: name.trim(), instruments: instruments ?? {} },
    });
    return NextResponse.json({
      id: song.id,
      name: song.name,
      instruments: song.instruments,
      archived: song.archivedAt !== null,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update song" }, { status: 500 });
  }
}

// アーカイブする / アーカイブから戻す
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { archived } = (await req.json()) as { archived?: unknown };
    if (typeof archived !== "boolean") {
      return NextResponse.json({ error: "archived は true か false で指定してください" }, { status: 400 });
    }
    const song = await prisma.song.update({
      where: { id },
      data: { archivedAt: archived ? new Date() : null },
    });
    return NextResponse.json({
      id: song.id,
      name: song.name,
      instruments: song.instruments,
      archived: song.archivedAt !== null,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to archive song" }, { status: 500 });
  }
}

// 完全に削除する。誤削除を防ぐため、アーカイブ済みの曲だけ削除できる
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { count } = await prisma.song.deleteMany({ where: { id, archivedAt: { not: null } } });
    if (count === 0) {
      return NextResponse.json({ error: "アーカイブにある曲だけ削除できます" }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete song" }, { status: 500 });
  }
}
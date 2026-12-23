"use client";
import { useState } from "react";
import { Archive, ArchiveRestore, ChevronDown, ChevronRight, Plus, Pencil, Trash2 } from "lucide-react";
import { useStore } from "@/store/useStore";
import { Song } from "@/types";
import { SongEditModal } from "./SongEditModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SongsManageViewProps {
    showToast: (msg: string, type?: "success" | "error") => void;
}

export function SongsManageView({ showToast }: SongsManageViewProps) {
    const { songs, addSong, updateSong, setSongArchived, deleteSong } = useStore();
    const activeSongs = songs.filter((song) => !song.archived);
    const archivedSongs = songs.filter((song) => song.archived);
    const [archiveOpen, setArchiveOpen] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingSong, setEditingSong] = useState<Song | null>(null);

    const handleSave = async (name: string, instruments: Song["instruments"]) => {
        try {
            if (editingSong) {
                await updateSong(editingSong.id, name, instruments);
                showToast("曲を更新しました");
            } else {
                await addSong(name, instruments);
                showToast("曲を追加しました");
            }
        } catch (e) {
            showToast((e as Error).message, "error");
        }
    };

    const handleDelete = async (song: Song) => {
        if (!window.confirm(`「${song.name}」を完全に削除しますか？\n元に戻すことはできません。`)) return;
        setBusyId(song.id);
        try {
            await deleteSong(song.id);
            showToast("曲を完全に削除しました");
        } catch (e) {
            showToast((e as Error).message, "error");
        } finally {
            setBusyId(null);
        }
    };

    const handleArchive = async (song: Song, archived: boolean) => {
        setBusyId(song.id);
        try {
            await setSongArchived(song.id, archived);
            showToast(archived ? "曲をアーカイブしました" : "曲を元に戻しました");
        } catch (e) {
            showToast((e as Error).message, "error");
        } finally {
            setBusyId(null);
        }
    };

    const openAdd = () => {
        setEditingSong(null);
        setModalOpen(true);
    };

    const openEdit = (song: Song) => {
        setEditingSong(song);
        setModalOpen(true);
    };

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                    <div>
                        <CardTitle>曲の管理</CardTitle>
                        <CardDescription className="mt-1">登録済み {activeSongs.length} 曲</CardDescription>
                    </div>
                    <Button
                        onClick={openAdd}
                    >
                        <Plus size={15} />
                        追加
                    </Button>
                </CardHeader>
            </Card>

            {activeSongs.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-16 text-zinc-500 text-sm pt-4">
                        曲がまだ登録されていません
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-2">
                    {activeSongs.map((song) => {
                        const count = Object.values(song.instruments).flat().length;
                        return (
                            <Card key={song.id}>
                                <CardContent className="flex items-center justify-between px-4 py-3">
                                    <div>
                                        <p className="font-medium text-zinc-900">{song.name}</p>
                                        <p className="text-xs text-zinc-500 mt-0.5">楽器 {count} 種</p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            onClick={() => openEdit(song)}
                                            variant="ghost"
                                            size="icon"
                                            className="text-zinc-500 hover:text-zinc-900"
                                            aria-label={`${song.name} を編集`}
                                        >
                                            <Pencil size={16} />
                                        </Button>
                                        <Button
                                            onClick={() => handleArchive(song, true)}
                                            disabled={busyId === song.id}
                                            variant="ghost"
                                            size="icon"
                                            className="text-zinc-500 hover:text-zinc-900"
                                            aria-label={`${song.name} をアーカイブ`}
                                            title="アーカイブ"
                                        >
                                            <Archive size={16} />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {archivedSongs.length > 0 && (
                <Card>
                    <CardHeader
                        className="cursor-pointer select-none"
                        onClick={() => setArchiveOpen((prev) => !prev)}
                    >
                        <div className="flex items-center gap-2">
                            {archiveOpen
                                ? <ChevronDown size={16} className="text-zinc-400 shrink-0" />
                                : <ChevronRight size={16} className="text-zinc-400 shrink-0" />
                            }
                            <CardTitle>アーカイブ</CardTitle>
                            <span className="text-xs text-zinc-500 font-normal">({archivedSongs.length}曲)</span>
                        </div>
                        <CardDescription className="pl-6">
                            申請作成には表示されません。ここで削除すると完全に消えます
                        </CardDescription>
                    </CardHeader>
                    {archiveOpen && (
                        <CardContent className="space-y-2">
                            {archivedSongs.map((song) => (
                                <div
                                    key={song.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3"
                                >
                                    <p className="min-w-0 text-sm font-medium text-zinc-600">{song.name}</p>
                                    <div className="flex items-center gap-1 shrink-0">
                                        <Button
                                            onClick={() => handleArchive(song, false)}
                                            disabled={busyId === song.id}
                                            variant="outline"
                                            size="sm"
                                            aria-label={`${song.name} を元に戻す`}
                                        >
                                            <ArchiveRestore size={14} />
                                            戻す
                                        </Button>
                                        <Button
                                            onClick={() => handleDelete(song)}
                                            disabled={busyId === song.id}
                                            variant="ghost"
                                            size="icon"
                                            className="text-zinc-500 hover:text-red-600 hover:bg-red-50"
                                            aria-label={`${song.name} を完全に削除`}
                                            title="完全に削除"
                                        >
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    )}
                </Card>
            )}

            <SongEditModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                song={editingSong}
                onSave={handleSave}
            />
        </div>
    );
}
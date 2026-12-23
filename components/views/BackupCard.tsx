"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface BackupCardProps {
    showToast: (msg: string, type?: "success" | "error") => void;
}

export function BackupCard({ showToast }: BackupCardProps) {
    const [downloading, setDownloading] = useState(false);

    const handleDownload = async () => {
        setDownloading(true);
        try {
            const res = await fetch("/api/backup", { cache: "no-store" });
            if (!res.ok) throw new Error();
            const url = URL.createObjectURL(await res.blob());
            const now = new Date();
            const date = [
                now.getFullYear(),
                String(now.getMonth() + 1).padStart(2, "0"),
                String(now.getDate()).padStart(2, "0"),
            ].join("-");
            const link = document.createElement("a");
            link.href = url;
            link.download = `percussion-backup-${date}.json`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            // すぐに解放すると保存に失敗するブラウザがあるため少し待つ
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            showToast("バックアップをダウンロードしました");
        } catch {
            showToast("バックアップに失敗しました", "error");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>バックアップ</CardTitle>
                <CardDescription>
                    曲・楽器・連動ルール・常時運搬セットを1つのファイルに保存します。年に1回、部の共有フォルダに保存してください。
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleDownload} disabled={downloading} variant="outline">
                    <Download size={15} />
                    {downloading ? "作成中..." : "バックアップをダウンロード"}
                </Button>
            </CardContent>
        </Card>
    );
}

"use client";

import { useRef, useState } from "react";
import { Download, Upload, Loader2, FileJson } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

export function ImportExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const setActiveBoardId = useAppStore(state => state.setActiveBoardId);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const boards = await db.boards.toArray();
      const items = await db.items.toArray();
      
      const data = {
        version: 1,
        timestamp: Date.now(),
        boards,
        items
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup-${new Date().toISOString().split('T')[0]}.travelpack`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.boards || !data.items) {
        throw new Error("Invalid format");
      }

      await db.transaction('rw', db.boards, db.items, async () => {
        await db.boards.clear();
        await db.items.clear();
        await db.boards.bulkAdd(data.boards);
        await db.items.bulkAdd(data.items);
      });

      if (data.boards.length > 0) {
        setActiveBoardId(data.boards[0].id);
      }
      
      alert("Import successful!");
    } catch (e) {
      console.error(e);
      alert("Import failed. Make sure the file is a valid .travelpack file.");
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        accept=".travelpack,.json"
        ref={fileInputRef}
        onChange={handleImport}
        className="hidden"
      />
      <Button 
        variant="outline" 
        onClick={handleExport}
        disabled={isExporting}
        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-md text-xs font-medium border border-zinc-700 h-9 hidden sm:flex text-zinc-300"
      >
        {isExporting ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
        <span className="hidden sm:inline">Export .travelpack</span>
      </Button>
      <Button 
        variant="outline" 
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-md text-xs font-medium border border-zinc-700 h-9 hidden sm:flex text-zinc-300"
      >
        {isImporting ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
        <span className="hidden sm:inline">Import</span>
      </Button>
    </div>
  );
}

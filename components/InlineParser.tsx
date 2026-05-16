"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { db, TravelItem, Status } from "@/lib/db";
import { ulid } from "ulid";
import { Loader2, Wand2, AlertCircle } from "lucide-react";
import { z } from "zod";

const responseSchema = z.object({
  items: z.array(
    z.object({
      name: z.string(),
      status: z.enum(["already_have", "need_to_buy", "packed", "optional", "missing_essentials"]),
      quantity: z.number().optional(),
      category: z.string().optional(),
    })
  )
});

export function InlineParser() {
  const [notes, setNotes] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const activeBoardId = useAppStore((state) => state.activeBoardId);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const performParse = async (textToParse: string, currentBoardId: string) => {
    if (!textToParse.trim() || !currentBoardId) return;
    
    setIsParsing(true);
    setErrorDetails(null);
    try {
      const res = await fetch("/api/gemini/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: textToParse }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        if (data.isRateLimit) {
           throw new Error(`Rate limit reached. Retry in ${data.retryAfter || 33}s.`);
        }
        throw new Error(data.error || "Failed to parse notes");
      }

      // Validating response
      const parsed = responseSchema.safeParse(data);
      if (!parsed.success) {
         throw new Error("Invalid output received from AI");
      }
      
      const items = parsed.data.items;
      if (items.length > 0) {
        const now = Date.now();
        const newItems: TravelItem[] = items.map((item, i: number) => ({
          id: ulid(),
          boardId: currentBoardId,
          name: item.name,
          quantity: item.quantity || 1,
          category: item.category || "General",
          priority: "medium", // Default fallback priority
          status: item.status as Status || "need_to_buy",
          order: now + i,
          createdAt: now,
          updatedAt: now,
        }));

        await db.items.bulkAdd(newItems);
        setNotes("");
      } else {
         setErrorDetails("No items extracted from notes.");
      }
    } catch (error: any) {
      console.error(error);
      setErrorDetails(error.message || "Network failure");
    } finally {
      setIsParsing(false);
    }
  };

  const handleParseClick = () => {
    if (isParsing || !notes.trim() || !activeBoardId) return;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Add debouncing to prevent rapid clicks making multiple requests
    timeoutRef.current = setTimeout(() => {
      performParse(notes, activeBoardId);
    }, 1500);
  };

  return (
    <div className="h-44 border-t border-zinc-800 p-6 bg-zinc-950/80 flex gap-6 shrink-0 shadow-[0_-10px_40px_-15px_rgba(37,99,235,0.05)] z-10 transition-all">
        <div className="flex-1 flex flex-col relative">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5"><Wand2 className="h-3 w-3" /> Intelligent Note Parser</span>
            {errorDetails && <span className="text-red-400 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errorDetails}</span>}
          </label>
          <textarea 
            className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/50 resize-none transition-all disabled:opacity-50"
            placeholder="Paste messy notes here (e.g. 'Pack the drone, buy batteries, already got a heavy jacket...')"
            value={notes}
            disabled={isParsing}
            onChange={(e) => setNotes(e.target.value)}
          ></textarea>
        </div>
        <div className="w-48 flex flex-col justify-end gap-3 pb-0">
          <button 
            type="button" 
            onClick={handleParseClick} 
            disabled={isParsing || !notes.trim()}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
          >
            {isParsing ? (
               <>
                 <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Parsing...
               </>
            ) : (
               <>
                 <Wand2 className="mr-2 h-4 w-4" /> Sync to Board
               </>
            )}
          </button>
        </div>
    </div>
  );
}

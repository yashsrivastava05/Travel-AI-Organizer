"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TravelItem, Status, db } from "@/lib/db";
import { useAppStore } from "@/lib/store";
import { ulid } from "ulid";
import { SortableItem } from "./SortableItem";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";

interface ColumnProps {
  id: Status;
  title: string;
  items: TravelItem[];
  colorClass: string;
  textColorClass: string;
}

export function Column({ id, title, items, colorClass, textColorClass }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const [isAdding, setIsAdding] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const activeBoardId = useAppStore((state) => state.activeBoardId);

  const handleAddItem = async () => {
    if (!newItemName.trim() || !activeBoardId) {
      setIsAdding(false);
      return;
    }
    
    const newItem: TravelItem = {
      id: ulid(),
      boardId: activeBoardId,
      name: newItemName.trim(),
      quantity: 1,
      category: "General",
      priority: "medium",
      status: id,
      order: Date.now(), // default end of list
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await db.items.add(newItem);
    setNewItemName("");
    setIsAdding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAddItem();
    if (e.key === "Escape") {
      setNewItemName("");
      setIsAdding(false);
    }
  };

  return (
    <div
      className={`min-w-[320px] w-[320px] shrink-0 flex flex-col max-h-[85vh] transition-colors overflow-hidden ${
        isOver ? "bg-zinc-900/40 rounded-xl" : ""
      }`}
    >
      <div className="py-3 px-2 flex flex-row items-center justify-between z-10 shrink-0">
        <h3 className={`text-sm font-bold flex items-center gap-2 uppercase tracking-wider ${textColorClass}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${colorClass}`}></span> {title}
        </h3>
        <span className="text-xs text-zinc-600 font-medium">
          {items.length}
        </span>
      </div>
      
      <div
        ref={setNodeRef}
        className="flex-1 p-2 overflow-y-auto space-y-3 pb-2 min-h-[150px]"
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          {items.map((item) => (
            <SortableItem key={item.id} item={item} />
          ))}
        </SortableContext>
        
        {items.length === 0 && !isAdding && (
          <div className="h-full min-h-[100px] flex items-center justify-center rounded-xl border-2 border-dashed border-zinc-800/80">
            <span className="text-xs text-zinc-600 font-medium">Drop items here</span>
          </div>
        )}
      </div>

      <div className="p-2 shrink-0">
        {isAdding ? (
          <div className="flex flex-col gap-2 w-full bg-zinc-900 border border-zinc-800 p-2 rounded-lg shadow-sm animate-in fade-in zoom-in-95 duration-100">
            <Input
              autoFocus
              placeholder="Item name..."
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={handleKeyDown}
              className="text-sm h-8 bg-black/20 border-zinc-700"
            />
            <div className="flex items-center justify-end gap-1">
              <Button size="icon" variant="ghost" className="h-7 w-7 text-zinc-400 hover:text-zinc-100" onClick={() => setIsAdding(false)}>
                <X className="h-4 w-4" />
              </Button>
              <Button size="sm" className="h-7 text-xs px-3 bg-blue-600 hover:bg-blue-500 text-white" onClick={handleAddItem}>
                Add
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="ghost"
            className="w-full justify-start text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add item
          </Button>
        )}
      </div>
    </div>
  );
}

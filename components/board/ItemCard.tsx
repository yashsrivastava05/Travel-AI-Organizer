"use client";

import { TravelItem, Priority, db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GripVertical, Trash2, Edit2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface ItemCardProps {
  item: TravelItem;
}

export function ItemCard({ item }: ItemCardProps) {
  const priorityColors: Record<Priority, string> = {
    low: "bg-blue-950 text-blue-400 border-blue-900/50",
    medium: "bg-orange-950 text-orange-400 border-orange-900/50",
    high: "bg-red-950 text-red-400 border-red-900/50",
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await db.items.delete(item.id);
  };

  return (
    <div className="p-3 bg-zinc-900/40 border border-zinc-800 rounded-lg group hover:border-zinc-700 transition-all cursor-grab active:cursor-grabbing relative outline-none shadow-sm">
      <div className="flex flex-col gap-1.5 pl-5">
        {/* Drag handle */}
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 text-zinc-600 group-hover:text-zinc-400 transition-colors">
          <GripVertical className="h-4 w-4" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <h4 className={`font-medium text-sm leading-tight ${item.status === 'packed' ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>{item.name}</h4>
          
          {item.quantity > 1 && (
            <span className="px-1.5 py-0.5 bg-zinc-800 text-[10px] rounded text-zinc-400 font-mono shrink-0 border border-zinc-700/50">
              x{item.quantity}
            </span>
          )}

          {/* Context menu purely for deletion */}
          <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-400 hover:text-zinc-200" onPointerDown={(e) => e.stopPropagation()} />}>
                   <Edit2 className="h-3.5 w-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800 text-zinc-200">
                <DropdownMenuItem className="text-red-400 hover:text-red-300 hover:bg-red-950/50 cursor-pointer" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          <span className="px-1.5 py-0.5 bg-zinc-800 text-[9px] rounded text-zinc-400">
            {item.category}
          </span>
          <span className={`px-1.5 py-0.5 text-[9px] rounded border ${priorityColors[item.priority]}`}>
            {item.priority}
          </span>
        </div>

        {/* Notes */}
        {item.notes && (
          <p className="text-[10px] text-zinc-500 line-clamp-2 mt-1">
            {item.notes}
          </p>
        )}
      </div>
    </div>
  );
}

// Separate component for the overlay to prevent double-interactions
export function ItemCardDragOverlay({ item }: { item: TravelItem }) {
  return (
    <div className="rotate-2 scale-105 shadow-2xl opacity-90 cursor-grabbing bg-zinc-900 rounded-lg">
      <ItemCard item={item} />
    </div>
  );
}

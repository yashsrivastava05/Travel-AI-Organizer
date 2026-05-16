"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { db, TravelItem, Status } from "@/lib/db";
import { ulid } from "ulid";
import { Map, Loader2, Plus, Check } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export function AssistantDialog() {
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState("");
  const [duration, setDuration] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [addedItems, setAddedItems] = useState<Record<number, boolean>>({});
  
  const activeBoardId = useAppStore((state) => state.activeBoardId);

  const handleGetSuggestions = async () => {
    if (!destination || !duration || !activeBoardId) return;

    setIsLoading(true);
    setSuggestions([]);
    setAddedItems({});
    try {
      // Get currently packed or owned items
      const existingDbItems = await db.items.where("boardId").equals(activeBoardId).toArray();
      const existingItemsList = existingDbItems.map(i => i.name);

      const res = await fetch("/api/gemini/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination, duration, existingItems: existingItemsList }),
      });

      if (!res.ok) throw new Error("Failed to get suggestions");

      const data = await res.json();
      if (data.items && Array.isArray(data.items)) {
        setSuggestions(data.items);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to generate suggestions. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddItem = async (item: any, index: number) => {
    if (!activeBoardId) return;
    
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const newItem: TravelItem = {
      id: ulid(),
      boardId: activeBoardId,
      name: item.name,
      quantity: item.quantity || 1,
      category: item.category || "General",
      priority: item.priority || "medium",
      status: item.status as Status || "need_to_buy",
      notes: item.notes,
      order: now,
      createdAt: now,
      updatedAt: now,
    };

    await db.items.add(newItem);
    setAddedItems(prev => ({...prev, [index]: true}));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary" className="gap-2 shrink-0" />}>
        <Map className="h-4 w-4" />
        AI Assistant
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>AI Travel Assistant</DialogTitle>
          <DialogDescription>
            Get smart packing recommendations tailored to your destination and trip duration, avoiding items you already have.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4 shrink-0">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="destination">Destination</Label>
              <Input
                id="destination"
                placeholder="e.g. 7 day Himachal trekking trip"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration / Season</Label>
              <Input
                id="duration"
                placeholder="e.g. 7 days in winter"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleGetSuggestions} disabled={isLoading || !destination || !duration}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Get Suggestions"}
          </Button>
        </div>

        {suggestions.length > 0 && (
          <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="space-y-3 pb-4">
              <h4 className="text-sm font-medium sticky top-0 bg-background py-2">Suggested Items</h4>
              {suggestions.map((item, index) => (
                <div key={index} className="flex items-start justify-between gap-3 p-3 rounded-lg border bg-card/50">
                   <div className="flex-1 space-y-1">
                     <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{item.name}</span>
                        {item.quantity > 1 && <span className="text-xs text-muted-foreground">x{item.quantity}</span>}
                     </div>
                     {item.notes && <p className="text-xs text-muted-foreground">{item.notes}</p>}
                     <div className="flex gap-2 mt-1">
                        <Badge variant="secondary" className="text-[10px] h-4 leading-none">{item.category}</Badge>
                        <Badge variant="outline" className="text-[10px] h-4 leading-none border-primary/20">{item.status.replace(/_/g, ' ')}</Badge>
                     </div>
                   </div>
                   <Button 
                      size="sm" 
                      variant={addedItems[index] ? "ghost" : "secondary"} 
                      className="h-8 shrink-0"
                      onClick={() => handleAddItem(item, index)}
                      disabled={addedItems[index]}
                    >
                     {addedItems[index] ? <Check className="h-4 w-4 text-green-500" /> : <Plus className="h-4 w-4" />}
                   </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}

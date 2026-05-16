"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { db, TravelItem, Status } from "@/lib/db";
import { ulid } from "ulid";
import { Plus } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { statusLabels } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export function QuickAddDialog() {
  const open = useAppStore((state) => state.isQuickAddOpen);
  const setOpen = useAppStore((state) => state.setQuickAddOpen);
  const activeBoardId = useAppStore((state) => state.activeBoardId);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("General");
  const [status, setStatus] = useState<Status>("need_to_buy");

  const handleAdd = async () => {
    if (!name.trim() || !activeBoardId) return;

    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const newItem: TravelItem = {
      id: ulid(),
      boardId: activeBoardId,
      name: name.trim(),
      quantity: 1,
      category: category.trim() || "General",
      priority: "medium",
      status,
      order: now,
      createdAt: now,
      updatedAt: now,
    };

    await db.items.add(newItem);
    handleClose();
  };

  const handleClose = () => {
    setName("");
    setCategory("General");
    setStatus("need_to_buy");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Quick Add Item</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
              }}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">
              Category
            </Label>
            <Input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <div className="col-span-3">
              <Select value={status} onValueChange={(val) => { if (val) setStatus(val as Status); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a column" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleAdd}>Add Item</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

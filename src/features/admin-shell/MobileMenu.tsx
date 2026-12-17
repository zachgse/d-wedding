"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LogoutButton } from "@/features/auth/LogoutButton";
import { AdminNav } from "./AdminNav";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label="Open menu"
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="p-4">
        <SheetHeader className="p-0">
          <SheetTitle className="font-heading text-2xl">Admin</SheetTitle>
        </SheetHeader>
        <AdminNav onNavigate={() => setOpen(false)} />
        <LogoutButton redirectTo="/admin/login" className="mt-auto h-11 justify-start" />
      </SheetContent>
    </Sheet>
  );
}

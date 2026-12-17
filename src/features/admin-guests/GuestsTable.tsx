"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { setGuestDisabled, setGuestPassword } from "./actions";

export type GuestRow = {
  uid: string;
  name: string;
  username: string;
  photoCount: number;
  disabled: boolean;
};

export function GuestsTable({ guests }: { guests: GuestRow[] }) {
  const [rows, setRows] = useState(guests);
  const [toDisable, setToDisable] = useState<GuestRow>();
  const [toReset, setToReset] = useState<GuestRow>();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function toggle(row: GuestRow, disabled: boolean) {
    setBusy(true);
    const result = await setGuestDisabled(row.uid, disabled);
    setBusy(false);
    if (!result.ok) return void toast.error(result.error);
    setRows((prev) => prev.map((r) => (r.uid === row.uid ? { ...r, disabled } : r)));
    toast.success(disabled ? "Guest disabled" : "Guest enabled");
  }

  async function savePassword() {
    if (!toReset) return;
    setBusy(true);
    const result = await setGuestPassword({ uid: toReset.uid, password });
    setBusy(false);
    if (!result.ok) return void toast.error(result.error);
    toast.success("Password updated");
    setToReset(undefined);
    setPassword("");
  }

  if (rows.length === 0)
    return <p className="text-ink-muted">No guests have signed up yet.</p>;

  return (
    <>
      <div className="rounded-lg border bg-surface">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Username</TableHead>
              <TableHead className="text-right">Photos</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.uid}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell className="text-ink-muted">{row.username}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.photoCount}
                </TableCell>
                <TableCell>{row.disabled ? "Disabled" : "Active"}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      className="h-11"
                      onClick={() => setToReset(row)}
                    >
                      Set password
                    </Button>
                    {row.disabled ? (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => toggle(row, false)}
                      >
                        Enable
                      </Button>
                    ) : (
                      <Button
                        variant="destructive"
                        className="h-11"
                        onClick={() => setToDisable(row)}
                      >
                        Disable
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={toDisable !== undefined}
        onOpenChange={(open) => !open && !busy && setToDisable(undefined)}
        title={`Disable ${toDisable?.name ?? "this guest"}?`}
        description="They are signed out on their next request and can't log in. Their photos stay until you delete them."
        confirmLabel="Disable"
        destructive
        pending={busy}
        onConfirm={async () => {
          if (toDisable) await toggle(toDisable, true);
          setToDisable(undefined);
        }}
      />

      <Dialog
        open={toReset !== undefined}
        onOpenChange={(open) => !open && !busy && setToReset(undefined)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set a new password</DialogTitle>
            <DialogDescription>
              For {toReset?.name}. Tell them the new password in person.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="text"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11"
            />
            <p className="text-sm text-ink-muted">At least 6 characters.</p>
          </div>
          <DialogFooter>
            <Button disabled={busy || password.length < 6} onClick={savePassword}>
              Save password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

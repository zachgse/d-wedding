"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Switch } from "@/components/ui/switch";
import { updateEventSettings } from "./actions";

type Props = { postingEnabled: boolean; signupEnabled: boolean };

function Row({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange(v: boolean): void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border bg-surface p-4">
      <span className="flex flex-col gap-1">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-ink-muted">{description}</span>
      </span>
      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-label={title}
      />
    </label>
  );
}

export function SettingsForm(initial: Props) {
  const [state, setState] = useState(initial);
  const [pending, setPending] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  async function save(patch: Partial<Props>) {
    setPending(true);
    const result = await updateEventSettings(patch);
    setPending(false);
    if (result.ok) setState((s) => ({ ...s, ...patch }));
    else toast.error(result.error);
  }

  return (
    <div className="flex max-w-xl flex-col gap-3">
      <Row
        title="Uploads and deletes"
        description="When off, guests can still browse and like, but can't upload or delete photos."
        checked={state.postingEnabled}
        disabled={pending}
        onChange={(v) => (v ? save({ postingEnabled: true }) : setConfirmClose(true))}
      />
      <Row
        title="Sign-up"
        description="When off, new guests can't create accounts."
        checked={state.signupEnabled}
        disabled={pending}
        onChange={(v) => save({ signupEnabled: v })}
      />
      <ConfirmDialog
        open={confirmClose}
        onOpenChange={setConfirmClose}
        title="Close uploads?"
        description="Guests will not be able to upload or delete photos until you turn this back on."
        confirmLabel="Close uploads"
        destructive
        pending={pending}
        onConfirm={async () => {
          await save({ postingEnabled: false });
          setConfirmClose(false);
        }}
      />
    </div>
  );
}

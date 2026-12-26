"use client";

import { useState, type ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "./icons";
import { TextField } from "./text-field";

/** A password box with a button to show what was typed. */
export function PasswordField(props: Omit<ComponentProps<typeof TextField>, "type" | "action">) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOffIcon : EyeIcon;

  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      action={
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          className="pressable grid size-control-md place-items-center rounded-md text-ink-muted"
          onClick={() => setShown(!shown)}
        >
          <Icon className="size-5" />
        </button>
      }
    />
  );
}

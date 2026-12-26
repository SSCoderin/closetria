"use client";

import { SegmentedControl } from "@/components/ui";

export function ThemePicker() {
  return (
    <SegmentedControl
      label="Appearance"
      defaultValue="auto"
      options={[
        { value: "auto", label: "Auto" },
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]}
      onChange={(event) => {
        const theme = event.target.value;
        if (theme === "auto") delete document.documentElement.dataset.theme;
        else document.documentElement.dataset.theme = theme;
      }}
    />
  );
}

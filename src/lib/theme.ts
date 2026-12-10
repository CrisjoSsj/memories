import type { CSSProperties } from "react";
import type { Template } from "./templates";

export function themeStyle(template: Template): CSSProperties {
  const { paper, ink, accent, film, glow } = template.colors;
  return {
    "--paper": paper,
    "--ink": ink,
    "--accent": accent,
    "--film": film,
    "--glow": glow,
  } as CSSProperties;
}

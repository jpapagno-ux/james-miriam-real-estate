import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { Slot } from "./Slot";

// The one supplied personal photograph. If the file is not in the build
// (for example while the repository is public), a marked placeholder is shown instead.

const variants = {
  portrait: { file: "james-miriam-portrait.webp", width: 900, height: 1125 },
  wide: { file: "james-miriam-wide.webp", width: 1152, height: 768 },
} as const;

export function CouplePhoto({
  variant,
  sizes,
  className = "",
  priority = false,
}: {
  variant: keyof typeof variants;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const v = variants[variant];
  const exists = fs.existsSync(path.join(process.cwd(), "public", "images", "people", v.file));
  if (!exists) {
    return <Slot tone="sand" brief="James & Miriam Papagno, the supplied photograph" className={className} essential />;
  }
  return (
    <Image
      src={`/images/people/${v.file}`}
      width={v.width}
      height={v.height}
      sizes={sizes}
      priority={priority}
      alt="James and Miriam Papagno seated together on a boat under a blue canopy, with open sky behind them"
      className={className}
    />
  );
}

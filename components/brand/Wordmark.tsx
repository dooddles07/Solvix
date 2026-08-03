import Image from "next/image";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: { tile: 26, text: "text-[17px]", gap: "gap-2.5" },
  md: { tile: 32, text: "text-[21px]", gap: "gap-3" },
  lg: { tile: 44, text: "text-[30px]", gap: "gap-3.5" },
} as const;

/**
 * The icon PNG ships with the brand navy baked in, so it is rendered as a
 * rounded tile rather than keyed out. The wordmark is live type — crisp at
 * any size and animatable, unlike the raster wordmark.
 */
export function Wordmark({
  size = "md",
  showText = true,
  className,
}: {
  size?: keyof typeof SIZES;
  showText?: boolean;
  className?: string;
}) {
  const s = SIZES[size];

  return (
    <span className={cn("inline-flex items-center", s.gap, className)}>
      <Image
        src="/solvix-icon.png"
        alt=""
        width={s.tile}
        height={s.tile}
        priority
        className="rounded-[26%] ring-1 ring-line"
        style={{ width: s.tile, height: s.tile }}
      />
      {showText && (
        <span
          className={cn(
            "font-semibold tracking-[-0.03em] text-paper lowercase",
            s.text,
          )}
        >
          solvix
        </span>
      )}
    </span>
  );
}

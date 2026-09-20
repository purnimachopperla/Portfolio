import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Project cover art, which may be a raster file or an SVG.
 *
 * The two take different paths on purpose:
 *
 * - **Raster** goes through next/image, which resizes, serves AVIF/WebP and
 *   generates a srcset. That's where the win is.
 *
 * - **SVG** is rendered with a plain `<img>`. The optimiser refuses remote SVG
 *   unless `dangerouslyAllowSVG` is on, and that flag is off deliberately: it
 *   makes the optimiser re-serve arbitrary remote SVG *from our own origin*,
 *   where an embedded `<script>` would run as first-party code. A plain `<img>`
 *   has no such hole — the SVG spec puts images in a script-disabled context,
 *   so scripts, external references and interactivity are all inert. Vector art
 *   also has nothing to gain from resizing.
 *
 * Decorative in both cases: the project title sits directly below this in real
 * text, so an alt here would only be read out twice.
 */
export function ProjectCover({
  src,
  className,
  priority = false,
  sizes,
}: {
  src: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const isSvg = src.split("?")[0].toLowerCase().endsWith(".svg");
  const shared = cn("absolute inset-0 h-full w-full object-cover", className);

  if (isSvg) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        aria-hidden
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={shared}
      />
    );
  }

  return (
    <Image
      src={src}
      alt=""
      aria-hidden
      fill
      priority={priority}
      sizes={sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
      className={cn("object-cover", className)}
    />
  );
}

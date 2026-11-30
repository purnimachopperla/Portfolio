"use client";

import type * as React from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

/**
 * Portrait with anti-casual-copying measures.
 *
 * ## What this actually does
 *
 * - Blocks the right-click menu, so "Save image as…" isn't one click away.
 * - Blocks drag, so the file can't be dragged to the desktop or into a chat.
 * - Puts a transparent layer over the image and makes the `<img>` itself
 *   pointer-transparent, so a long-press on mobile (and any right-click that
 *   slips through) targets an empty div rather than an image element.
 * - Hides the portrait from printing and from "Save as PDF".
 * - Disables text/image selection.
 *
 * ## What this does NOT do, and cannot
 *
 * - **It cannot stop screenshots.** Screenshots are taken by the operating
 *   system. A web page is never told one happened and has no way to intervene.
 *   Nothing in a browser can change that.
 * - **It cannot stop a determined download.** The browser must fetch the file
 *   to paint it, so by the time anyone sees the portrait it is already in
 *   their cache. DevTools' network panel, "View source", or disabling
 *   JavaScript all retrieve it.
 *
 * These measures stop the casual right-click. They are speed bumps, not locks,
 * and it would be dishonest to present them as anything else. The real
 * protections for a photograph are serving a resolution too small to be worth
 * stealing (which `sizes` already does here — the delivered file is a few
 * hundred pixels wide, not the 1140×1380 original) and, if it ever matters, a
 * visible watermark.
 */
export function ProtectedImage({
  className,
  wrapperClassName,
  ...props
}: ImageProps & { wrapperClassName?: string }) {
  const block = (e: React.SyntheticEvent) => {
    e.preventDefault();
    return false;
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: These handlers only block context-menu and drag copying of the protected image.
    <span
      className={cn("relative block select-none", wrapperClassName)}
      onContextMenu={block}
      onDragStart={block}
    >
      <Image
        {...props}
        draggable={false}
        onContextMenu={block}
        onDragStart={block}
        className={cn(
          "pointer-events-none select-none print:invisible",
          className
        )}
        style={{
          // Safari/older WebKit honour this rather than `draggable`.
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          ...props.style,
        }}
      />
      {/*
        Transparent shield. A long-press or right-click lands on this empty
        element, so the browser offers no image context menu at all. It must
        not be focusable or announced — the real <img> underneath still carries
        the alt text for assistive tech.
      */}
      <span
        aria-hidden
        className="absolute inset-0 z-10 block"
        onContextMenu={block}
        onDragStart={block}
      />
    </span>
  );
}

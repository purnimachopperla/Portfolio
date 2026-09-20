"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X, FileText, Download } from "lucide-react";
import {
  certifications,
  issuers,
  issuerBrand,
  type Certification,
  type Issuer,
} from "@/lib/data/certifications";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TiltCard } from "@/components/bits/tilt-card";
import { GlareHover } from "@/components/bits/glare-hover";

type Filter = "All" | Issuer;

export function CertGallery() {
  const [filter, setFilter] = React.useState<Filter>("All");
  const [active, setActive] = React.useState<Certification | null>(null);

  const filtered =
    filter === "All"
      ? certifications
      : certifications.filter((c) => c.issuer === filter);

  // Close lightbox on Escape + lock scroll while open.
  React.useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

  return (
    <>
      {/* Filter tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        <FilterPill
          active={filter === "All"}
          onClick={() => setFilter("All")}
          label="All"
          count={certifications.length}
        />
        {issuers.map((iss) => (
          <FilterPill
            key={iss}
            active={filter === iss}
            onClick={() => setFilter(iss)}
            label={iss}
            count={certifications.filter((c) => c.issuer === iss).length}
          />
        ))}
      </div>

      {/* Grid */}
      <motion.div
        layout
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((cert) => (
            <motion.div
              key={cert.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              <CertCard cert={cert} onOpen={() => setActive(cert)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Lightbox with inline PDF preview */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${active.title} certificate`}
          >
            <div
              className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm"
              aria-hidden
            />
            <motion.div
              className="relative z-10 flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-surface"
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{active.title}</h3>
                  <p className="truncate text-sm text-muted-foreground">
                    {active.issuer}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <a
                    href={active.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open in new tab"
                    className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-accent"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                  <a
                    href={active.file}
                    download
                    aria-label="Download PDF"
                    className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-accent"
                  >
                    <Download className="size-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActive(null)}
                    aria-label="Close"
                    className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-surface-muted"
                  >
                    <X className="size-5" />
                  </button>
                </div>
              </div>

              {/* PDF preview */}
              <div className="relative flex-1 bg-surface-muted">
                <iframe
                  src={`${active.file}#view=FitH`}
                  title={`${active.title} certificate`}
                  className="h-full w-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function CertCard({
  cert,
  onOpen,
}: {
  cert: Certification;
  onOpen: () => void;
}) {
  const brand = issuerBrand[cert.issuer];
  return (
    <TiltCard className="h-full" max={6}>
      <GlareHover className="h-full rounded-2xl">
        <button
          type="button"
          onClick={onOpen}
          className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left transition-all duration-300 hover:border-accent hover:shadow-xl"
        >
      {/* Cover — real .webp thumbnail with a branded gradient fallback */}
      <div
        className="relative flex h-44 items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(135deg, ${brand.from}, ${brand.to})`,
        }}
      >
        <Image
          src={cert.cover}
          alt={`${cert.title} certificate preview`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
        {/* readability gradient for the issuer label */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent"
        />
        <span className="absolute bottom-3 left-4 text-sm font-semibold text-white drop-shadow">
          {cert.issuer}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white backdrop-blur">
          <FileText className="size-3" /> PDF
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-semibold leading-snug">{cert.title}</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {cert.skills.map((s) => (
            <Badge key={s} variant="outline">
              {s}
            </Badge>
          ))}
        </div>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
          View certificate
        </span>
          </div>
        </button>
      </GlareHover>
    </TiltCard>
  );
}

function FilterPill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
        active
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-surface text-muted-foreground hover:border-accent hover:text-accent"
      )}
    >
      {label}
      <span
        className={cn(
          "rounded-full px-1.5 text-xs",
          active ? "bg-white/20" : "bg-surface-muted"
        )}
      >
        {count}
      </span>
    </button>
  );
}

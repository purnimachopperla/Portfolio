import type { Project } from "@/lib/data/projects";

const descriptions: Record<Project["visual"], string> = {
  health: "Abstract editorial artwork about health and machine learning",
  academic: "Abstract editorial artwork about education and information systems",
  focus: "Abstract editorial artwork about time and focused work",
};

/** Flat, locally rendered cover art. These are concept illustrations, not app screenshots. */
export function ProjectArtwork({
  visual,
  className,
}: {
  visual: Project["visual"];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 720 440"
      role="img"
      aria-label={descriptions[visual]}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="720" height="440" fill="#EAE4DA" />
      <path d="M0 344H720V440H0z" fill="#DED5C8" />
      <path d="M40 40H680" stroke="#BDB2A3" strokeWidth="2" />
      <path d="M40 400H680" stroke="#BDB2A3" strokeWidth="2" />
      {visual === "health" && (
        <>
          <text x="42" y="83" fill="#493B34" fontFamily="Georgia,serif" fontSize="22" letterSpacing="3">CARE / COMPUTATION</text>
          <circle cx="388" cy="224" r="112" fill="#C64C2B" />
          <circle cx="388" cy="224" r="78" stroke="#F4EEE5" strokeWidth="2" />
          <path d="M370 177H406V207H436V243H406V273H370V243H340V207H370V177Z" fill="#F4EEE5" />
          <path d="M128 200H230M128 224H230M128 248H230" stroke="#766557" strokeWidth="4" strokeLinecap="round" />
          <path d="M500 200H592M500 224H592M500 248H592" stroke="#766557" strokeWidth="4" strokeLinecap="round" />
          <text x="42" y="380" fill="#493B34" fontFamily="Georgia,serif" fontSize="52">01</text>
          <text x="124" y="378" fill="#493B34" fontFamily="Arial,sans-serif" fontSize="14" letterSpacing="2">A HUMAN-CENTRED COMPUTING STUDY</text>
        </>
      )}
      {visual === "academic" && (
        <>
          <text x="42" y="83" fill="#493B34" fontFamily="Georgia,serif" fontSize="22" letterSpacing="3">LEARNING / ORGANIZED</text>
          <rect x="218" y="126" width="284" height="214" rx="4" fill="#F4EEE5" />
          <rect x="218" y="126" width="284" height="42" fill="#263A42" />
          <rect x="244" y="190" width="88" height="112" fill="#D7B15D" />
          <path d="M350 198H474M350 224H452M350 250H462M350 276H430M350 302H475" stroke="#7C7770" strokeWidth="6" strokeLinecap="round" />
          <rect x="118" y="198" width="76" height="100" fill="#C64C2B" />
          <rect x="526" y="158" width="74" height="100" fill="#536A68" />
          <path d="M136 224H176M136 242H176M136 260H168M544 184H582M544 202H582M544 220H574" stroke="#F4EEE5" strokeWidth="4" strokeLinecap="round" />
          <text x="42" y="380" fill="#493B34" fontFamily="Georgia,serif" fontSize="52">02</text>
          <text x="124" y="378" fill="#493B34" fontFamily="Arial,sans-serif" fontSize="14" letterSpacing="2">A CLEARER VIEW OF ACADEMIC RECORDS</text>
        </>
      )}
      {visual === "focus" && (
        <>
          <text x="42" y="83" fill="#493B34" fontFamily="Georgia,serif" fontSize="22" letterSpacing="3">TIME / ATTENTION</text>
          <rect x="180" y="142" width="360" height="190" rx="94" fill="#263A42" />
          <circle cx="360" cy="237" r="67" fill="#EAE4DA" />
          <circle cx="360" cy="237" r="52" stroke="#C64C2B" strokeWidth="9" strokeDasharray="212 116" transform="rotate(-90 360 237)" />
          <path d="M360 204V238L385 256" stroke="#263A42" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="115" y="196" width="40" height="82" fill="#C64C2B" />
          <rect x="565" y="196" width="40" height="82" fill="#D7B15D" />
          <path d="M92 352H628" stroke="#85786B" strokeWidth="3" />
          <circle cx="238" cy="352" r="7" fill="#C64C2B" />
          <circle cx="360" cy="352" r="7" fill="#263A42" />
          <circle cx="482" cy="352" r="7" fill="#D7B15D" />
          <text x="42" y="380" fill="#493B34" fontFamily="Georgia,serif" fontSize="52">03</text>
          <text x="124" y="378" fill="#493B34" fontFamily="Arial,sans-serif" fontSize="14" letterSpacing="2">A STUDY IN ROUTINE AND DEEP WORK</text>
        </>
      )}
    </svg>
  );
}

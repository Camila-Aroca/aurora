import type { AreaColorToken } from "@/types/entities";

interface ColorClassSet {
  bg: string;
  text: string;
  border: string;
  borderLeft: string;
  dot: string;
  soft: string; // low-opacity background wash, for subtle accents
  medium: string; // bolder wash for blocks that carry text — clearly colored, still legible
  ring: string;
  solidText: string; // text color to pair with `bg` when it's a full-strength fill
  gradient: string; // two-stop gradient anchored on this color, for bolder cards/headers
}

interface TintedCardContrastClassSet {
  mode: "light-surface" | "dark-surface";
  cardBorder: string;
  title: string;
  body: string;
  meta: string;
  icon: string;
  chip: string;
  control: string;
  controlDone: string;
  progressTrack: string;
  progressBar: string;
}

// Tailwind needs the full class strings present in source to include them in
// the build — this map exists so area colors can be chosen dynamically at
// runtime without losing any classes to purge.
export const areaColorClasses: Record<AreaColorToken, ColorClassSet> = {
  "dusty-rose": {
    bg: "bg-dusty-rose dark:bg-dusty-rose/25",
    text: "text-dusty-rose dark:text-soft-rose",
    border: "border-dusty-rose dark:border-dusty-rose/35",
    borderLeft: "border-l-dusty-rose",
    dot: "bg-dusty-rose",
    soft: "bg-dusty-rose/15 dark:bg-dusty-rose/12",
    medium: "bg-dusty-rose/45 dark:bg-dusty-rose/18",
    ring: "ring-dusty-rose/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-dusty-rose to-soft-rose dark:from-[#D98495]/75 dark:to-[#E7C7CC]/60",
  },
  "soft-rose": {
    bg: "bg-soft-rose dark:bg-soft-rose/22",
    text: "text-soft-rose dark:text-soft-rose",
    border: "border-soft-rose dark:border-soft-rose/35",
    borderLeft: "border-l-soft-rose",
    dot: "bg-soft-rose",
    soft: "bg-soft-rose/20 dark:bg-soft-rose/12",
    medium: "bg-soft-rose/55 dark:bg-soft-rose/18",
    ring: "ring-soft-rose/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-soft-rose to-pale-lavender dark:from-[#F3CED5]/78 dark:to-[#D98495]/48",
  },
  sage: {
    bg: "bg-sage dark:bg-sage/35",
    text: "text-sage dark:text-pale-sage",
    border: "border-sage dark:border-sage/40",
    borderLeft: "border-l-sage",
    dot: "bg-sage",
    soft: "bg-sage/15 dark:bg-sage/12",
    medium: "bg-sage/45 dark:bg-sage/20",
    ring: "ring-sage/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-sage to-pale-sage dark:from-[#A7B07A]/72 dark:to-[#D7D2B2]/56",
  },
  "pale-sage": {
    bg: "bg-pale-sage dark:bg-pale-sage/22",
    text: "text-pale-sage dark:text-pale-sage",
    border: "border-pale-sage dark:border-pale-sage/35",
    borderLeft: "border-l-pale-sage",
    dot: "bg-pale-sage",
    soft: "bg-pale-sage/25 dark:bg-pale-sage/12",
    medium: "bg-pale-sage/60 dark:bg-pale-sage/18",
    ring: "ring-pale-sage/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-pale-sage to-gold dark:from-[#C8D0A4]/72 dark:to-[#8F9A63]/48",
  },
  lavender: {
    bg: "bg-lavender dark:bg-lavender/18",
    text: "text-lavender dark:text-cream",
    border: "border-lavender dark:border-lavender/28",
    borderLeft: "border-l-lavender",
    dot: "bg-lavender",
    soft: "bg-lavender/15 dark:bg-lavender/10",
    medium: "bg-lavender/45 dark:bg-lavender/14",
    ring: "ring-lavender/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-lavender to-pale-lavender dark:from-[#DED1C2]/72 dark:to-[#D98495]/32",
  },
  "pale-lavender": {
    bg: "bg-pale-lavender dark:bg-pale-lavender/14",
    text: "text-pale-lavender dark:text-pale-lavender",
    border: "border-pale-lavender dark:border-pale-lavender/22",
    borderLeft: "border-l-pale-lavender",
    dot: "bg-pale-lavender",
    soft: "bg-pale-lavender/30 dark:bg-pale-lavender/10",
    medium: "bg-pale-lavender/65 dark:bg-pale-lavender/14",
    ring: "ring-pale-lavender/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-pale-lavender to-soft-rose dark:from-[#FAEDEF]/78 dark:to-[#D98495]/36",
  },
  gold: {
    bg: "bg-gold dark:bg-gold/22",
    text: "text-gold dark:text-cream",
    border: "border-gold dark:border-gold/30",
    borderLeft: "border-l-gold",
    dot: "bg-gold",
    soft: "bg-gold/15 dark:bg-gold/10",
    medium: "bg-gold/45 dark:bg-gold/16",
    ring: "ring-gold/40",
    solidText: "text-charcoal dark:text-ivory",
    gradient: "bg-gradient-to-br from-gold to-dusty-rose dark:from-[#DED1C2]/74 dark:to-[#D98495]/40",
  },
  "plum-grey": {
    bg: "bg-plum-grey dark:bg-ivory/12",
    text: "text-plum-grey dark:text-ivory",
    border: "border-plum-grey dark:border-ivory/18",
    borderLeft: "border-l-plum-grey",
    dot: "bg-plum-grey",
    soft: "bg-plum-grey/12 dark:bg-ivory/8",
    medium: "bg-plum-grey/35 dark:bg-ivory/12",
    ring: "ring-plum-grey/40",
    solidText: "text-warm-white",
    gradient: "bg-gradient-to-br from-plum-grey to-charcoal dark:from-ivory/12 dark:to-burgundy/35",
  },
};

const lightTintForeground: TintedCardContrastClassSet = {
  mode: "light-surface",
  cardBorder: "aurora-tint-card-light",
  title: "text-charcoal aurora-tint-title-light",
  body: "text-charcoal/70 aurora-tint-body-light",
  meta: "text-charcoal/55 aurora-tint-meta-light",
  icon: "text-charcoal/70 aurora-tint-icon-light",
  chip: "bg-warm-white/60 text-charcoal/70 aurora-tint-chip-light",
  control: "border-charcoal/20 bg-warm-white/60 text-charcoal/70 aurora-tint-control-light",
  controlDone: "border-charcoal/40 bg-charcoal/80 text-warm-white aurora-tint-control-done-light",
  progressTrack: "bg-warm-white/50 aurora-tint-progress-track-light",
  progressBar: "bg-charcoal/70 aurora-tint-progress-bar-light",
};

const darkTintForeground: TintedCardContrastClassSet = {
  mode: "dark-surface",
  cardBorder: "border-warm-white/20 aurora-tint-card-dark",
  title: "text-warm-white aurora-tint-title-dark",
  body: "text-warm-white/75 aurora-tint-body-dark",
  meta: "text-warm-white/65 aurora-tint-meta-dark",
  icon: "text-warm-white/80 aurora-tint-icon-dark",
  chip: "border border-warm-white/20 bg-warm-white/15 text-warm-white/80 aurora-tint-chip-dark",
  control: "border-warm-white/20 bg-warm-white/15 text-warm-white/80 aurora-tint-control-dark",
  controlDone: "border-charcoal/40 bg-charcoal/80 text-warm-white aurora-tint-control-done-dark",
  progressTrack: "bg-warm-white/20 aurora-tint-progress-track-dark",
  progressBar: "bg-warm-white aurora-tint-progress-bar-dark",
};

export const tintedCardContrastClasses: Record<AreaColorToken, TintedCardContrastClassSet> = {
  "dusty-rose": lightTintForeground,
  "soft-rose": lightTintForeground,
  sage: lightTintForeground,
  "pale-sage": lightTintForeground,
  lavender: lightTintForeground,
  "pale-lavender": lightTintForeground,
  gold: lightTintForeground,
  "plum-grey": darkTintForeground,
};

// Real color values (not Tailwind classes) for contexts that need an actual
// paintable value — SVG stroke/fill, canvas, chart libraries.
export const AREA_COLOR_HEX: Record<AreaColorToken, string> = {
  "dusty-rose": "#E8A4C2",
  "soft-rose": "#F0AC8E",
  sage: "#ABC275",
  "pale-sage": "#9FDBC7",
  lavender: "#A8B3EE",
  "pale-lavender": "#CBD3F7",
  gold: "#F0D171",
  "plum-grey": "#2A211C",
};

// Neutral, low-key hex for chart grids/tracks/"planned vs. actual" background
// bars — a cream tone rather than any specific area color.
export const NEUTRAL_CHART_HEX = "#EFDFC0";

// Fixed rotation used where a card needs a color but isn't tied to a
// specific area (e.g. Weekly Big Three) — cycles through the palette so
// three adjacent cards never repeat a hue.
export const ROTATING_COLORS: AreaColorToken[] = [
  "dusty-rose",
  "sage",
  "lavender",
  "gold",
  "soft-rose",
  "pale-sage",
];

export const priorityClasses = {
  critical: "bg-dusty-rose/20 text-plum-grey border-dusty-rose/40",
  high: "bg-gold/20 text-plum-grey border-gold/40",
  medium: "bg-pale-sage/40 text-plum-grey border-sage/30",
  low: "bg-cream text-plum-grey/70 border-cream",
} as const;

export const statusClasses = {
  not_started: "bg-cream text-charcoal/60",
  in_progress: "bg-pale-lavender/60 text-plum-grey",
  blocked: "bg-dusty-rose/25 text-plum-grey",
  done: "bg-sage/25 text-plum-grey",
  needs_review: "bg-gold/25 text-plum-grey",
} as const;

// A soft "sunset mesh" for hero/header moments — periwinkle into bubblegum
// pink into mustard, echoing the gradient-banner reference (Communia-style),
// pitched at the same pastel intensity as the rest of the palette rather than
// a neon-saturated version. Raw hex values (not theme()) because Tailwind's
// arbitrary-value parser doesn't reliably resolve theme() lookups for
// hyphenated custom color names.
export const heroGradient =
  "bg-[linear-gradient(135deg,#A8B3EE_0%,#E8A4C2_45%,#F0AC8E_70%,#F0D171_100%)]";

// A quieter version for smaller surfaces (buttons, badges) that still reads
// as the same "sunset" family without competing with foreground content.
export const heroGradientSoft =
  "bg-[linear-gradient(135deg,#CBD3F7_0%,#F0C4DC_50%,#F6E2A8_100%)]";

export const motion = {
  fast: 0.18,
  base: 0.25,
  slow: 0.4,
};

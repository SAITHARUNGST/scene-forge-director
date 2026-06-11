/**
 * Screenplay script parser.
 *
 * Supports:
 *  - Standard slug-line format  (INT./EXT. LOCATION - TIME)
 *  - Fountain format            (INT./EXT. without dashes too)
 *  - Scene numbers              (e.g.  "14. INT. OFFICE - DAY")
 *  - Mixed case headings        (both "INT." and "int.")
 */

export interface ParsedScene {
  id: string;
  heading: string;
  location: string;
  timeOfDay: string;
  description: string;
  shots: any[];
}

const SLUG_RE = /^[\s\d#.]*(?:INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.|I\/E\.)\s+.+/i;

const TIME_PATTERNS: Record<string, string> = {
  MORNING: "MORNING",
  DAWN: "DAWN",
  DAY: "DAY",
  AFTERNOON: "AFTERNOON",
  DUSK: "DUSK",
  EVENING: "EVENING",
  NIGHT: "NIGHT",
  CONTINUOUS: "DAY",
  LATER: "DAY",
  MOMENTS: "DAY",
};

/** Lines that look like character names (all-caps, < 40 chars, no punctuation at end) */
const isCharacterCue = (line: string) =>
  /^[A-Z][A-Z0-9 '.\-()]+$/.test(line.trim()) && line.trim().length < 40;

/** Lines that look like parentheticals */
const isParenthetical = (line: string) => /^\s*\(.*\)\s*$/.test(line);

/** Lines that are scene transitions (FADE IN, CUT TO, etc.) */
const isTransition = (line: string) =>
  /^(FADE\s+(IN|OUT)|CUT\s+TO|DISSOLVE\s+TO|SMASH\s+(CUT|TO)|MATCH\s+CUT)[\s:]*$/i.test(
    line.trim(),
  );

function extractLocation(heading: string): string {
  // Strip leading scene numbers like "14." or "#14#"
  let clean = heading.replace(/^[\d#.\s]+/, "").trim();
  // Strip the INT./EXT. prefix
  clean = clean
    .replace(/^(INT\/EXT\.|EXT\/INT\.|I\/E\.|INT\.|EXT\.)\s*/i, "")
    .trim();
  // Everything before the last dash (the time-of-day separator)
  const dashIndex = clean.lastIndexOf(" - ");
  if (dashIndex !== -1) {
    return clean.substring(0, dashIndex).trim();
  }
  // Some scripts use just a space before the time word
  for (const timeWord of Object.keys(TIME_PATTERNS)) {
    const idx = clean.toUpperCase().lastIndexOf(timeWord);
    if (idx > 0) {
      return clean.substring(0, idx).trim();
    }
  }
  return clean;
}

function extractTimeOfDay(heading: string): string {
  const upper = heading.toUpperCase();
  // Check after the last dash first
  const dashIndex = upper.lastIndexOf(" - ");
  if (dashIndex !== -1) {
    const after = upper.substring(dashIndex + 3).trim();
    for (const [pattern, canonical] of Object.entries(TIME_PATTERNS)) {
      if (after.includes(pattern)) return canonical;
    }
  }
  // Fallback: scan the whole line
  for (const [pattern, canonical] of Object.entries(TIME_PATTERNS)) {
    if (upper.includes(pattern)) return canonical;
  }
  return "DAY";
}

/**
 * Parse a plain-text screenplay into an array of scenes.
 * Works on raw .txt content or text extracted from a PDF.
 */
export function parseScript(text: string): ParsedScene[] {
  const lines = text.split(/\r?\n/);
  const scenes: ParsedScene[] = [];
  let currentScene: ParsedScene | null = null;
  let sceneIndex = 0;
  let skipNextLine = false; // for character-cue → ignore dialogue line after

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      skipNextLine = false;
      continue;
    }

    // ── Scene heading ──────────────────────────────────────────────────────
    if (SLUG_RE.test(trimmed)) {
      if (currentScene) scenes.push(currentScene);
      sceneIndex += 1;
      currentScene = {
        id: `scene-${sceneIndex}`,
        heading: trimmed,
        location: extractLocation(trimmed),
        timeOfDay: extractTimeOfDay(trimmed),
        description: "",
        shots: [],
      };
      skipNextLine = false;
      continue;
    }

    if (!currentScene) continue;

    // ── Skip transitions, character cues and their following dialogue ──────
    if (isTransition(trimmed)) continue;
    if (isCharacterCue(trimmed)) {
      skipNextLine = true;
      continue;
    }
    if (skipNextLine) {
      // This is the dialogue line – skip it
      skipNextLine = false;
      continue;
    }
    if (isParenthetical(trimmed)) continue;

    // ── Action / description lines ─────────────────────────────────────────
    if (currentScene.description.length < 500) {
      currentScene.description +=
        (currentScene.description ? " " : "") + trimmed;
    }
  }

  if (currentScene) scenes.push(currentScene);
  return scenes;
}

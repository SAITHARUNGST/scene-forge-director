/**
 * Screenplay script parser.
 *
 * Supports:
 *  - Standard slug-line format  (INT./EXT. LOCATION - TIME)
 *  - Fountain format            (INT./EXT. without dashes too)
 *  - Scene numbers              (e.g.  "14. INT. OFFICE - DAY")
 *  - Mixed case headings        (both "INT." and "int.")
 */

export interface SceneElement {
  type: "action" | "character" | "dialogue" | "parenthetical" | "transition";
  content: string;
}

export interface ParsedScene {
  id: string;
  heading: string;
  location: string;
  timeOfDay: string;
  description: string; // Initial action only (first paragraph)
  fullContent: SceneElement[]; // Complete scene with dialogue, characters, etc.
  shots: any[];
}

// More flexible slug line pattern - handles various formatting quirks
const SLUG_RE =
  /^[\s\d#.]*(?:INT\b|EXT\b|INT\/EXT\b|EXT\/INT\b|I\/E\b|INTERIOR\b|EXTERIOR\b)[\s.:\-\/]+.+/i;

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
const isCharacterCue = (line: string) => {
  const trimmed = line.trim();
  // Must be all caps, but exclude scene headings
  if (!/^[A-Z][A-Z0-9 '.\-()]+$/.test(trimmed)) return false;
  if (trimmed.length >= 40) return false;
  // Exclude if it looks like a scene heading
  if (/^(INT|EXT|INTERIOR|EXTERIOR|I\/E|INT\/EXT|EXT\/INT)/i.test(trimmed))
    return false;
  return true;
};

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
export function parseScript(text: string, debug = false): ParsedScene[] {
  const lines = text.split(/\r?\n/);
  const scenes: ParsedScene[] = [];
  let currentScene: ParsedScene | null = null;
  let sceneIndex = 0;
  let awaitingDialogue = false;

  if (debug) {
    console.log(`[parser] Parsing ${lines.length} lines`);
  }

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      awaitingDialogue = false;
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
        fullContent: [],
        shots: [],
      };
      if (debug) {
        console.log(
          `[parser] Scene ${sceneIndex} found at line ${i + 1}: ${trimmed.substring(0, 60)}`,
        );
      }
      awaitingDialogue = false;
      continue;
    }

    if (!currentScene) continue;

    // ── Transitions ────────────────────────────────────────────────────────
    if (isTransition(trimmed)) {
      currentScene.fullContent.push({ type: "transition", content: trimmed });
      continue;
    }

    // ── Character cue ──────────────────────────────────────────────────────
    if (isCharacterCue(trimmed)) {
      currentScene.fullContent.push({ type: "character", content: trimmed });
      awaitingDialogue = true;
      continue;
    }

    // ── Parenthetical (within dialogue) ────────────────────────────────────
    if (isParenthetical(trimmed)) {
      currentScene.fullContent.push({
        type: "parenthetical",
        content: trimmed,
      });
      continue;
    }

    // ── Dialogue ───────────────────────────────────────────────────────────
    if (awaitingDialogue) {
      currentScene.fullContent.push({ type: "dialogue", content: trimmed });
      // Dialogue can continue on next lines until blank line or new element
      continue;
    }

    // ── Action / description ───────────────────────────────────────────────
    currentScene.fullContent.push({ type: "action", content: trimmed });

    // For the short description, only capture initial action (first paragraph)
    if (currentScene.description.length === 0) {
      currentScene.description = trimmed;
    } else if (
      currentScene.description.length < 200 &&
      currentScene.fullContent.filter((el) => el.type === "action").length === 1
    ) {
      // Continue building initial description from first action block only
      currentScene.description += " " + trimmed;
    }
  }

  if (currentScene) scenes.push(currentScene);

  if (debug) {
    console.log(`[parser] ✓ Parsed ${scenes.length} scenes total`);
    scenes.forEach((s, idx) => {
      const elementCounts = s.fullContent.reduce(
        (acc, el) => {
          acc[el.type] = (acc[el.type] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );
      console.log(
        `  ${idx + 1}. ${s.heading}`,
        `(${s.description.substring(0, 40)}...)`,
        `[${JSON.stringify(elementCounts)}]`,
      );
    });
  }

  return scenes;
}

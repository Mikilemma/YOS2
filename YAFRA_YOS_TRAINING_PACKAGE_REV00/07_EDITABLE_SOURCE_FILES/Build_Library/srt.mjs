// Build SRT subtitles from a narration script with chapter timecodes.
// Chapter timecodes anchor the cue timeline so subtitles match the chapter index.

const wordsPerSecond = 2.45;
const minCue = 2.2;
const maxCue = 8.5;
const gap = 0.35;

const toSeconds = value => {
  const [h, m, s] = value.split(':').map(Number);
  return h * 3600 + m * 60 + s;
};
const stamp = seconds => {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor(ms / 60000) % 60).padStart(2, '0');
  const s = String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  const rest = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${rest}`;
};

function cues(text, budget) {
  const pieces = text.split(/(?<=[.!?])\s+/).flatMap(sentence => {
    if (sentence.split(/\s+/).length <= 34) return [sentence];
    const words = sentence.split(/\s+/);
    const half = Math.ceil(words.length / 2);
    return [words.slice(0, half).join(' '), words.slice(half).join(' ')];
  });
  const weights = pieces.map(piece => Math.max(1, piece.split(/\s+/).length));
  const total = weights.reduce((sum, value) => sum + value, 0);
  const available = Math.max(budget, pieces.length * minCue);
  return pieces.map((piece, index) => {
    const ideal = (available * weights[index]) / total;
    return {text: piece.trim(), duration: Math.min(maxCue, Math.max(minCue, ideal))};
  });
}

export function buildSrt(markdown) {
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
  const chapters = [];
  let current = null;
  let paragraph = [];
  const flush = () => {
    if (current && paragraph.length) current.paragraphs.push(paragraph.join(' '));
    paragraph = [];
  };
  for (const line of lines) {
    const heading = line.match(/^##\s+\[(\d{2}:\d{2}:\d{2})\]\s+(.+)$/);
    if (heading) {
      flush();
      current = {start: toSeconds(heading[1]), title: heading[2].trim(), paragraphs: []};
      chapters.push(current);
      continue;
    }
    if (/^#\s+/.test(line) || !line.trim()) { flush(); continue; }
    paragraph.push(line.trim());
  }
  flush();

  const out = [];
  chapters.forEach((chapter, index) => {
    const next = chapters[index + 1]?.start;
    const budget = next ? next - chapter.start : chapter.paragraphs.reduce((sum, p) => sum + p.split(/\s+/).length / wordsPerSecond, 0);
    let cursor = chapter.start;
    for (const text of chapter.paragraphs) {
      const remaining = next ? Math.max(1, next - cursor) : Number.POSITIVE_INFINITY;
      for (const cue of cues(text, Math.min(remaining, 999))) {
        const start = cursor;
        const end = Math.min(start + cue.duration, next ? next - 0.05 : start + cue.duration);
        if (end - start < 0.8) break;
        out.push({start, end, text: cue.text});
        cursor = end + gap;
        if (next && cursor >= next - 0.4) break;
      }
      if (next && cursor >= next - 0.4) break;
    }
  });

  return out.map((cue, index) => `${index + 1}\n${stamp(cue.start)} --> ${stamp(cue.end)}\n${cue.text}\n`).join('\n');
}

export function narrationStats(markdown) {
  const text = String(markdown).replace(/^#.*$/gm, '');
  const words = text.split(/\s+/).filter(Boolean).length;
  return {words, minutes: words / (wordsPerSecond * 60)};
}

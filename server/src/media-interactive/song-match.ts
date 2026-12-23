// Higher scores favour an exact song name, including when the artist is omitted.
// Compare short queries by word so that a spelling mistake does not change providers.
function words(value: string) {
  return value.toLowerCase().replace(/ё/g, 'е')
    .replace(/&(?:amp|quot|#39);/g, ' ')
    .match(/[\p{L}\p{N}]+/gu)?.slice(0, 40) ?? [];
}

function wordMatch(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 3 || b.length < 3) return 0;
  if (b.startsWith(a) && a.length >= 4) return 0.88;
  const max = Math.max(a.length, b.length) >= 8 ? 2 : 1;
  if (Math.abs(a.length - b.length) > max || a.length > 40) return 0;
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  let before = previous;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(row[j - 1] + 1, previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], before[j - 2] + 1);
      }
    }
    before = previous;
    previous = row;
  }
  return previous[b.length] <= max ? 1 - previous[b.length] / Math.max(a.length, b.length) : 0;
}

type Candidate = {
  title: string;
  artist?: string;
  popularity?: number;
};

export function bestSong<T extends Candidate>(query: string, options: T[]): T | null {
  const tokens = words(query);
  if (!tokens.length) return null;
  let best: T | null = null;
  let bestScore = -1;
  const versions = /^(remix|cover|karaoke|live|instrumental|slowed|sped|кавер|ремикс|караоке|концерт)$/;
  for (const [index, option] of options.entries()) {
    const title = words(option.title);
    const all = [...title, ...words(option.artist ?? '')];
    if (!title.length) continue;
    const scores = tokens.map(token => Math.max(...all.map(word => wordMatch(token, word))));
    const similarity = scores.reduce((sum, score) => sum + score, 0) / tokens.length;
    if (similarity < 0.71 || (tokens.length < 4 && scores.includes(0))) continue;
    if (!title.some(word => tokens.some(token => wordMatch(token, word) > 0)) &&
        words(option.artist ?? '').join(' ') !== tokens.join(' ')) continue;
    const variant = title.some(word => versions.test(word) && !tokens.includes(word));
    const exact = title.join(' ') === tokens.join(' ') || all.join(' ') === tokens.join(' ') ||
      [...words(option.artist ?? ''), ...title].join(' ') === tokens.join(' ');
    const popularity = Math.min(1, Math.log10(1 + Math.max(0, option.popularity ?? 0)) / 9);
    const wholeTitle = title.length === tokens.length &&
      title.every((word, i) => wordMatch(tokens[i], word) >= 0.75);
    const score = similarity + (exact ? 0.12 : wholeTitle ? 0.09 : 0) + popularity * 0.21 +
      0.035 / (index + 1) - (variant ? 0.25 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = option;
    }
  }
  return best;
}

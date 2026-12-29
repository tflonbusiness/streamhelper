import { createContext, useContext } from 'react'

export const NickColors = createContext<ReadonlyMap<string, string>>(new Map())

export function nicknameColor(name: string, kick?: string | null) {
  if (kick && /^#[a-f0-9]{6}$/i.test(kick)) {
    const rgb = [1, 3, 5].map(i => parseInt(kick.slice(i, i + 2), 16))
    // Preserve the supplied color whenever it reaches 4.5:1 on the raised panel.
    for (let step = 0; step <= 20; step++) {
      const channels = rgb.map(c => Math.round(c + (255 - c) * step / 20))
      const [r, g, b] = channels.map(c => c <= 10 ? c / 3294.6 : ((c / 255 + .055) / 1.055) ** 2.4)
      if (.2126 * r + .7152 * g + .0722 * b >= .27)
        return step ? 'rgb(' + channels.join(', ') + ')' : kick
    }
  }
  let hash = 2166136261
  for (const char of name.toLowerCase()) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return 'hsl(' + ((hash >>> 0) % 360) + ' 78% 78%)'
}

export function useNickColor(name: string) {
  return useContext(NickColors).get(name) ?? nicknameColor(name)
}

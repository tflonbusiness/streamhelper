import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const W = 200
const H = 64

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'widgets')
mkdirSync(outDir, { recursive: true })

function wrap(inner) {
  return `<svg viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">\n${inner}\n</svg>\n`
}

/** Centered 72×40 icon band — minimal filled + stroke, high contrast. */
function bonusBuy(c) {
  return wrap(`
  <g transform="translate(64 12)">
    <rect x="0" y="22" width="14" height="18" rx="3" fill="${c}" fill-opacity="0.2"/>
    <rect x="20" y="14" width="14" height="26" rx="3" fill="${c}" fill-opacity="0.35"/>
    <rect x="40" y="6" width="14" height="34" rx="3" fill="${c}" fill-opacity="0.5"/>
    <rect x="60" y="0" width="14" height="40" rx="3" stroke="${c}" stroke-width="2" fill="${c}" fill-opacity="0.12"/>
  </g>`)
}

function prizeSpin(c) {
  return wrap(`
  <g transform="translate(100 32)">
    <circle r="22" stroke="${c}" stroke-width="2" fill="${c}" fill-opacity="0.08"/>
    <path d="M0 0 L0 -22 A22 22 0 0 1 19 -11 Z" fill="${c}" fill-opacity="0.35"/>
    <circle r="4" fill="${c}"/>
  </g>`)
}

function chatRoll(c) {
  return wrap(`
  <g transform="translate(78 14)">
    <path d="M8 8 H52 a6 6 0 0 1 6 6 V26 a6 6 0 0 1-6 6 H28 L16 38 V32 H8 a6 6 0 0 1-6-6 V14 a6 6 0 0 1 6-6 Z" stroke="${c}" stroke-width="2" fill="${c}" fill-opacity="0.1" stroke-linejoin="round"/>
    <circle cx="22" cy="20" r="4" fill="${c}" fill-opacity="0.85"/>
    <circle cx="38" cy="20" r="3" fill="${c}" fill-opacity="0.35"/>
    <circle cx="50" cy="20" r="3" fill="${c}" fill-opacity="0.35"/>
  </g>`)
}

function mediaInteractive(c) {
  return wrap(`
  <g transform="translate(82 12)">
    <rect x="0" y="0" width="56" height="40" rx="8" stroke="${c}" stroke-width="2" fill="${c}" fill-opacity="0.08"/>
    <path d="M24 12 L24 28 L38 20 Z" fill="${c}" fill-opacity="0.75" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>
  </g>`)
}

function firstReaction(c) {
  return wrap(`
  <g transform="translate(100 32)">
    <path d="M-6 -18 L2 -2 L-2 -2 L6 18 L-2 6 L2 6 L-6 -18 Z" fill="${c}" fill-opacity="0.85" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>
  </g>`)
}

function growingJackpot(c) {
  return wrap(`
  <g transform="translate(58 44)">
    <path d="M0 0 L24 -28 L48 -12 L72 -36" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="72" cy="-36" r="5" fill="${c}"/>
    <path d="M66 -42 L72 -36 L78 -42" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.5"/>
  </g>`)
}

const files = {
  'bonus-buy.svg': bonusBuy('#FBBF24'),
  'prize-spin.svg': prizeSpin('#A78BFA'),
  'chat-roll.svg': chatRoll('#56B4F8'),
  'media-interactive.svg': mediaInteractive('#F87171'),
  'first-reaction.svg': firstReaction('#FBBF24'),
  'growing-jackpot.svg': growingJackpot('#3ECF8E'),
}

for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(outDir, name), svg, 'utf8')
}

console.log('Wrote', Object.keys(files).length, 'minimal illustrations to', outDir)

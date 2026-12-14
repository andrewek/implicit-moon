// Moon phase for a given date, drawn as a tiny inline SVG at build time.

const SYNODIC_MONTH = 29.530588853 // days
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)

// 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
export function moonPhase(date) {
  const noon = date.getTime() + 12 * 60 * 60 * 1000
  const cycles = (noon - KNOWN_NEW_MOON) / 86_400_000 / SYNODIC_MONTH
  return ((cycles % 1) + 1) % 1
}

export function moonName(phase) {
  const names = [
    "new moon", "waxing crescent", "first quarter", "waxing gibbous",
    "full moon", "waning gibbous", "last quarter", "waning crescent",
  ]
  return names[Math.round(phase * 8) % 8]
}

// Northern-hemisphere view: waxing moons are lit on the right.
export function moonSvg(date) {
  const phase = moonPhase(date)
  const waxing = phase < 0.5
  const terminator = Math.abs(Math.cos(2 * Math.PI * phase)).toFixed(3)
  const crescent = phase < 0.25 || phase > 0.75
  const limbSweep = waxing ? 1 : 0
  const terminatorSweep = crescent === waxing ? 0 : 1
  const label = `Published under a ${moonName(phase)}`

  return `<svg class="moon" viewBox="-1.1 -1.1 2.2 2.2" role="img" aria-label="${label}">` +
    `<title>${label}</title>` +
    `<circle r="1" fill="currentColor" opacity="0.18"/>` +
    `<path fill="currentColor" d="M0-1A1 1 0 0 ${limbSweep} 0 1A${terminator} 1 0 0 ${terminatorSweep} 0-1Z"/>` +
    `</svg>`
}

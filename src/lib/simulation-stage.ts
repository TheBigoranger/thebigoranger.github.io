/** What the live simulations have in common: their first frame at build time, and playback and pointer in the browser. */
import type { Vec } from './formation'

/** Samples per second kept in the history (every 4th step of 1/60 s) */
export const SAMPLE_EVERY = 4
export const SAMPLE_RATE = 60 / SAMPLE_EVERY
export const TRAIL_SECONDS = 4

const TRAIL_PARTS = 3

// The y axis points up in the model and down on screen.
export const point = ([x, y]: Vec) => `${x.toFixed(3)} ${(-y).toFixed(3)}`

/** For each agent, its recent path in pieces from oldest to newest. */
export function trailPaths(history: { agents: Vec[] }[]): string[][] {
  const recent = history.slice(-TRAIL_SECONDS * SAMPLE_RATE - 1)
  const size = Math.ceil(recent.length / TRAIL_PARTS)
  return recent[0].agents.map((_, i) =>
    Array.from({ length: TRAIL_PARTS }, (_, part) => {
      const piece = recent.slice(part * size, (part + 1) * size + 1)
      return piece.length < 2 ? '' : 'M' + piece.map((s) => point(s.agents[i])).join('L')
    }),
  )
}

/** Position of the pointer in the model. */
export function toModel(stage: SVGSVGElement, event: Pick<MouseEvent, 'clientX' | 'clientY'>): Vec {
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(stage.getScreenCTM()!.inverse())
  return [p.x, -p.y]
}

/** Change of position that an arrow key asks for, or undefined for other keys. */
export function arrowMove(key: string, size: number): Vec | undefined {
  const moves: Record<string, Vec> = {
    ArrowLeft: [-size, 0],
    ArrowRight: [size, 0],
    ArrowUp: [0, size],
    ArrowDown: [0, -size],
  }
  return moves[key]
}

/**
 * Calls `advance` in every frame with the number of steps of `dt` seconds that
 * are due, while `root` is on screen. The button pauses and continues. With
 * reduced motion, playback starts paused.
 */
export function startPlayback({ root, button, dt, signal, advance }: {
  root: HTMLElement
  button: HTMLButtonElement
  dt: number
  signal: AbortSignal
  advance: (steps: number) => void
}): { readonly playing: boolean } {
  let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let visible = true
  let frame = 0
  let last = 0
  let owed = 0

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    // After a pause or a slow frame, continue from here instead of catching up.
    owed = Math.min(owed + (now - last) / 1000, 0.1)
    last = now
    let steps = 0
    while (owed >= dt) {
      owed -= dt
      steps += 1
    }
    advance(steps)
  }

  function schedule() {
    cancelAnimationFrame(frame)
    button.textContent = playing ? button.dataset.pauseLabel! : button.dataset.runLabel!
    if (!playing || !visible || document.hidden) return
    last = performance.now()
    owed = 0
    frame = requestAnimationFrame(tick)
  }

  button.addEventListener('click', () => {
    playing = !playing
    schedule()
  }, { signal })

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  observer.observe(root)
  document.addEventListener('visibilitychange', schedule, { signal })
  signal.addEventListener('abort', () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
  })
  schedule()

  return { get playing() { return playing } }
}

/** Starts the simulation on every page that has the selected element, and stops it when the page goes. */
export function onEveryPage(selector: string, start: (root: HTMLElement) => () => void): void {
  let stop: (() => void) | undefined
  document.addEventListener('astro:page-load', () => {
    stop?.()
    const root = document.querySelector<HTMLElement>(selector)
    stop = root ? start(root) : undefined
  })
  document.addEventListener('astro:before-swap', () => stop?.())
}

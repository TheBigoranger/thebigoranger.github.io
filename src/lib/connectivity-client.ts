import { DT, createConnectivity, run, sampleOf, setTarget, step, type Sample } from './connectivity'
import {
  CHART_SECONDS,
  STILL_TIME,
  chartPath,
  isConnected,
  labelHeights,
  linksOf,
  tetherOf,
  translate,
} from './connectivity-view'
import type { Vec } from './formation'
import { SAMPLE_EVERY, SAMPLE_RATE, arrowMove, startPlayback, toModel, trailPaths } from './simulation-stage'

const KEY_STEP = 0.1
/** Distance of the targets from the edge of the picture, m. It leaves room for agents that make way. */
const MARGIN = 0.4
/** Without motion, a new target is answered by the state this much later. */
const ANSWER_SECONDS = 4

/** Runs the simulation in `root` and returns a function that stops it. */
export function startConnectivity(root: HTMLElement): () => void {
  const all = <T extends Element>(selector: string) => [...root.querySelectorAll<T>(selector)]
  const one = <T extends Element>(selector: string) => root.querySelector<T>(selector)!
  const controller = new AbortController()
  const { signal } = controller

  const stage = one<SVGSVGElement>('[data-stage]')
  const bodies = all<SVGGElement>('[data-body]')
  const targetEls = all<SVGGElement>('[data-target]')
  const tetherEls = all<SVGPathElement>('[data-tether]')
  const trailEls = all<SVGPathElement>('[data-trail]')
  const linkEls = all<SVGPathElement>('[data-link]')
  const [curve2, curve3] = all<SVGPathElement>('[data-curve]')
  const [label2, label3] = all<HTMLElement>('[data-curve-label]')
  const value = one<HTMLElement>('[data-lambda2]')
  const status = one<HTMLElement>('[data-status]')
  const filterToggle = one<HTMLInputElement>('[data-filter]')

  let sim = createConnectivity(filterToggle.checked)
  let history = run(sim, STILL_TIME)
  let steps = 0
  /** The agent whose target the visitor is dragging, and the pointer that drags it */
  let held: { agent: number; pointer: number } | null = null
  /** A touch beside the agents may be the start of a scroll, so it counts only when it ends as a click. */
  let touchedBackground = false

  const keep = (samples: Sample[]) => {
    history = [...history, ...samples].slice(-CHART_SECONDS * SAMPLE_RATE - 1)
  }

  function drawBodies() {
    bodies.forEach((body, i) => {
      body.setAttribute('transform', translate(sim.agents[i]))
      body.setAttribute('aria-pressed', String(sim.priority === i))
      body.classList.toggle('priority', sim.priority === i)
      body.classList.toggle('filtered', sim.filtered[i])
      body.classList.toggle('held', held?.agent === i)
      targetEls[i].setAttribute('transform', translate(sim.targets[i]))
      tetherEls[i].setAttribute('d', tetherOf(sim, i))
    })
    linksOf(sim).forEach((link, i) => {
      linkEls[i].setAttribute('d', link.d)
      linkEls[i].setAttribute('stroke-width', String(link.width))
    })
  }

  function drawHistory() {
    trailPaths(history).flat().forEach((d, i) => trailEls[i].setAttribute('d', d))
    curve2.setAttribute('d', chartPath(history, 'lambda2'))
    curve3.setAttribute('d', chartPath(history, 'lambda3'))
    const now = history[history.length - 1]
    ;[label2.style.top, label3.style.top] = labelHeights(now)
    value.textContent = now.lambda2.toFixed(2)
    const word = isConnected(now) ? status.dataset.connectedLabel! : status.dataset.splitLabel!
    // Screen readers announce every change of this element.
    if (status.textContent !== word) status.textContent = word
  }

  function draw() {
    drawBodies()
    drawHistory()
  }

  function advance(count: number) {
    let sampled = false
    for (let k = 0; k < count; k++) {
      step(sim)
      steps += 1
      if (steps % SAMPLE_EVERY === 0) {
        keep([sampleOf(sim)])
        sampled = true
      }
    }
    drawBodies()
    if (sampled) drawHistory()
  }

  /** Skip ahead without animating. */
  function answer(seconds: number) {
    keep(run(sim, seconds).slice(1))
    draw()
  }

  function place(i: number, target: Vec) {
    const { right, top } = stage.getBoundingClientRect()
    const corner = toModel(stage, { clientX: right, clientY: top })
    const inside = (axis: 0 | 1) => {
      const limit = corner[axis] - MARGIN
      return Math.max(-limit, Math.min(limit, target[axis]))
    }
    setTarget(sim, i, [inside(0), inside(1)])
    if (!playback.playing) draw()
  }

  function nearest([x, y]: Vec): number {
    const distances = sim.agents.map((a) => Math.hypot(a[0] - x, a[1] - y))
    return distances.indexOf(Math.min(...distances))
  }

  /** The scenario of the paper from its start, or at the time of the first frame while paused. */
  function restart() {
    held = null
    sim = createConnectivity(filterToggle.checked)
    history = [sampleOf(sim)]
    if (playback.playing) draw()
    else answer(STILL_TIME)
  }

  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || held) return
    const body = (event.target as Element).closest<SVGGElement>('[data-body]')
    touchedBackground = !body && event.pointerType === 'touch'
    if (touchedBackground) return
    const target = toModel(stage, event)
    held = { agent: body ? bodies.indexOf(body) : nearest(target), pointer: event.pointerId }
    stage.setPointerCapture(event.pointerId)
    place(held.agent, target)
  }, { signal })
  stage.addEventListener('pointermove', (event) => {
    if (held?.pointer === event.pointerId) place(held.agent, toModel(stage, event))
  }, { signal })
  stage.addEventListener('lostpointercapture', (event) => {
    if (held?.pointer !== event.pointerId) return
    held = null
    if (!playback.playing) answer(ANSWER_SECONDS)
  }, { signal })
  stage.addEventListener('click', (event) => {
    if (!touchedBackground) return
    const target = toModel(stage, event)
    place(nearest(target), target)
    if (!playback.playing) answer(ANSWER_SECONDS)
  }, { signal })

  bodies.forEach((body, i) => {
    body.setAttribute('tabindex', '0')
    body.setAttribute('role', 'button')
    body.addEventListener('keydown', (event) => {
      const move = event.key === 'Enter' || event.key === ' ' ? [0, 0] : arrowMove(event.key, KEY_STEP)
      if (!move) return
      event.preventDefault()
      const from = sim.targets[i]
      place(i, [from[0] + move[0], from[1] + move[1]])
    }, { signal })
    body.addEventListener('keyup', (event) => {
      if (!playback.playing && event.key.startsWith('Arrow')) answer(ANSWER_SECONDS)
    }, { signal })
    // Screen readers click without a pointer.
    body.addEventListener('click', (event) => {
      if (event.detail === 0) place(i, sim.targets[i])
    }, { signal })
  })

  one<HTMLButtonElement>('[data-reset]').addEventListener('click', restart, { signal })
  filterToggle.addEventListener('change', restart, { signal })

  for (const el of all<HTMLElement>('[data-live-only]')) el.classList.remove('invisible')

  const playback = startPlayback({ root, button: one<HTMLButtonElement>('[data-run]'), dt: DT, signal, advance })
  draw()

  return () => controller.abort()
}

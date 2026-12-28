import { DT, STAGE, createFormation, outsideObstacle, run, step, type Vec } from './formation'
import { STILL_TIME, leaderLinks, linksOf } from './formation-view'
import {
  SAMPLE_EVERY,
  SAMPLE_RATE,
  TRAIL_SECONDS,
  arrowMove,
  startPlayback,
  toModel,
  trailPaths,
} from './simulation-stage'

const KEY_STEP = 0.2
/** Without motion, a disturbance is answered by the state this much later. */
const ANSWER_SECONDS = 4

/** Runs the simulation in `root` and returns a function that stops it. */
export function startFormation(root: HTMLElement): () => void {
  const all = <T extends Element>(selector: string) => [...root.querySelectorAll<T>(selector)]
  const one = <T extends Element>(selector: string) => root.querySelector<T>(selector)!
  const controller = new AbortController()
  const { signal } = controller

  const stage = one<SVGSVGElement>('[data-stage]')
  const bodies = all<SVGGElement>('[data-body]')
  const trailEls = all<SVGPathElement>('[data-trail]')
  const linkEls = all<SVGPathElement>('[data-link]')
  const leaderLinkEls = all<SVGPathElement>('[data-leader-link]')
  let formation = createFormation()
  let history = run(formation, STILL_TIME)
  let steps = 0

  const keep = (samples: typeof history) => {
    history = [...history, ...samples].slice(-TRAIL_SECONDS * SAMPLE_RATE - 1)
  }

  function drawBodies() {
    for (const body of bodies) {
      const i = Number(body.dataset.body)
      const [x, y] = i < 0 ? formation.leader : formation.agents[i]
      body.setAttribute('transform', `translate(${x.toFixed(3)} ${(-y).toFixed(3)})`)
      if (i < 0) continue
      body.classList.toggle('filtered', formation.status[i].filtered)
      body.classList.toggle('saturated', formation.status[i].saturated)
    }
    linksOf(formation).forEach((link, i) => {
      linkEls[i].setAttribute('d', link.d)
      linkEls[i].setAttribute('stroke-width', String(link.width))
    })
    leaderLinks(formation).forEach((d, i) => leaderLinkEls[i].setAttribute('d', d))
  }

  function drawHistory() {
    trailPaths(history).flat().forEach((d, i) => trailEls[i].setAttribute('d', d))
  }

  function draw() {
    drawBodies()
    drawHistory()
  }

  function advance(count: number) {
    let sampled = false
    for (let k = 0; k < count; k++) {
      step(formation)
      steps += 1
      if (steps % SAMPLE_EVERY === 0) {
        keep([{ agents: formation.agents, leader: formation.leader }])
        sampled = true
      }
    }
    drawBodies()
    if (sampled) drawHistory()
  }

  /** Skip ahead without animating. */
  function answer(seconds: number) {
    const samples = run(formation, seconds)
    keep(samples.slice(1))
    draw()
  }

  function place(i: number, target: Vec) {
    if (i < 0) {
      formation.leader = [
        Math.max(-STAGE[0], Math.min(STAGE[0], target[0])),
        Math.max(-STAGE[1], Math.min(STAGE[1], target[1])),
      ]
    } else {
      formation.agents = formation.agents.map((x, k) => (k === i ? outsideObstacle(target) : x))
    }
    if (!playback.playing) draw()
  }

  for (const body of bodies) {
    const i = Number(body.dataset.body)
    body.setAttribute('tabindex', '0')
    body.setAttribute('role', 'button')

    body.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      body.setPointerCapture(event.pointerId)
      formation.held = i
      body.classList.add('held')
      place(i, toModel(stage, event))
    }, { signal })
    body.addEventListener('pointermove', (event) => {
      if (formation.held === i && body.hasPointerCapture(event.pointerId)) place(i, toModel(stage, event))
    }, { signal })
    body.addEventListener('lostpointercapture', () => {
      formation.held = null
      body.classList.remove('held')
      if (!playback.playing) answer(ANSWER_SECONDS)
    }, { signal })

    body.addEventListener('keydown', (event) => {
      const move = arrowMove(event.key, KEY_STEP)
      if (!move) return
      event.preventDefault()
      const from = i < 0 ? formation.leader : formation.agents[i]
      place(i, [from[0] + move[0], from[1] + move[1]])
    }, { signal })
    body.addEventListener('keyup', (event) => {
      if (!playback.playing && event.key.startsWith('Arrow')) answer(ANSWER_SECONDS)
    }, { signal })
  }

  function restart() {
    formation = createFormation()
    history = []
    answer(STILL_TIME)
  }

  one<HTMLButtonElement>('[data-reset]').addEventListener('click', restart, { signal })

  for (const el of all<HTMLElement>('[data-live-only]')) el.classList.remove('invisible')

  const playback = startPlayback({ root, button: one<HTMLButtonElement>('[data-run]'), dt: DT, signal, advance })

  return () => controller.abort()
}

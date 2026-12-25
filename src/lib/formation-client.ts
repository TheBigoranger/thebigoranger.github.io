import {
  DEFAULTS,
  DT,
  barrier,
  createFormation,
  outsideObstacle,
  run,
  step,
  STAGE,
  type Params,
  type Vec,
} from './formation'
import {
  PLOT_SECONDS,
  SAMPLE_EVERY,
  SAMPLE_RATE,
  barrierPaths,
  formatLowest,
  formatRatio,
  leaderLinks,
  linksOf,
  readingsOf,
  trailPaths,
} from './formation-view'

const KEY_STEP = 0.2
/** Without motion, a disturbance is answered by the state this much later. */
const ANSWER_SECONDS = 4

/** Runs the simulation in `root` and returns a function that stops it. The panel is optional. */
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
  const barrierEls = all<SVGPathElement>('[data-barrier]')
  const sliders = all<HTMLInputElement>('[data-param]')
  const runButton = one<HTMLButtonElement>('[data-run]')
  const reading = Object.fromEntries(
    all<HTMLElement>('[data-reading]').map((el) => [el.dataset.reading, el]),
  )

  // `live` in src/i18n/messages/formation.ts, in the language of the page.
  const labels: { pause: string; run: string; over1000: string } = JSON.parse(root.dataset.labels!)

  const params: Params = { ...DEFAULTS }
  const stillTime = Number(root.dataset.stillTime)
  let formation = createFormation()
  let history = run(formation, params, stillTime)
  let lowest = Math.min(...history.flatMap((s) => s.agents.map(barrier)))
  let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let visible = true
  let frame = 0
  let last = 0
  let owed = 0
  let steps = 0

  const keep = (samples: typeof history) => {
    history = [...history, ...samples].slice(-PLOT_SECONDS * SAMPLE_RATE - 1)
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
    linksOf(formation, params.range).forEach((link, i) => {
      linkEls[i].setAttribute('d', link.d)
      linkEls[i].setAttribute('stroke-width', String(link.width))
    })
    leaderLinks(formation).forEach((d, i) => leaderLinkEls[i].setAttribute('d', d))
  }

  function drawHistory() {
    trailPaths(history).flat().forEach((d, i) => trailEls[i].setAttribute('d', d))
    if (barrierEls.length > 0) {
      barrierPaths(history).forEach((d, i) => barrierEls[i].setAttribute('d', d))
    }
    const now = readingsOf(formation, params)
    lowest = Math.min(lowest, now.smallest)
    if (!reading.saturated) return
    reading.saturated.textContent = String(now.saturated)
    reading.smallest.textContent = now.smallest.toFixed(3)
    reading.lowest.textContent = formatLowest(lowest)
    reading.ratio.textContent = formatRatio(now.ratio, labels.over1000)
    reading.split.hidden = now.ratio !== null
  }

  function draw() {
    drawBodies()
    drawHistory()
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    // After a pause or a slow frame, continue from here instead of catching up.
    owed = Math.min(owed + (now - last) / 1000, 0.1)
    last = now
    let sampled = false
    while (owed >= DT) {
      step(formation, params)
      owed -= DT
      steps += 1
      for (const x of formation.agents) lowest = Math.min(lowest, barrier(x))
      if (steps % SAMPLE_EVERY === 0) {
        keep([{ agents: formation.agents, leader: formation.leader }])
        sampled = true
      }
    }
    drawBodies()
    if (sampled) drawHistory()
  }

  function schedule() {
    cancelAnimationFrame(frame)
    runButton.textContent = playing ? labels.pause : labels.run
    if (!playing || !visible || document.hidden) return
    last = performance.now()
    owed = 0
    frame = requestAnimationFrame(tick)
  }

  /** Skip ahead without animating. */
  function answer(seconds: number) {
    const samples = run(formation, params, seconds)
    for (const s of samples) for (const x of s.agents) lowest = Math.min(lowest, barrier(x))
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
    if (!playing) draw()
  }

  function toModel(event: PointerEvent): Vec {
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(stage.getScreenCTM()!.inverse())
    return [p.x, -p.y]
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
      place(i, toModel(event))
    }, { signal })
    body.addEventListener('pointermove', (event) => {
      if (formation.held === i && body.hasPointerCapture(event.pointerId)) place(i, toModel(event))
    }, { signal })
    body.addEventListener('lostpointercapture', () => {
      formation.held = null
      body.classList.remove('held')
      if (!playing) answer(ANSWER_SECONDS)
    }, { signal })

    body.addEventListener('keydown', (event) => {
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key]
      if (!move) return
      event.preventDefault()
      const from = i < 0 ? formation.leader : formation.agents[i]
      place(i, [from[0] + KEY_STEP * move[0], from[1] + KEY_STEP * move[1]])
    }, { signal })
    body.addEventListener('keyup', (event) => {
      if (!playing && event.key.startsWith('Arrow')) answer(ANSWER_SECONDS)
    }, { signal })
  }

  for (const slider of sliders) {
    const name = slider.dataset.param as keyof Params
    const value = one<HTMLElement>(`[data-value="${name}"]`)
    slider.disabled = false
    slider.value = String(params[name])
    slider.addEventListener('input', () => {
      params[name] = Number(slider.value)
      value.textContent = params[name].toFixed(1)
      // Standing still, show the same run again with the new setting.
      if (!playing) restart()
    }, { signal })
  }

  function restart() {
    formation = createFormation()
    history = []
    lowest = Infinity
    answer(stillTime)
  }

  runButton.addEventListener('click', () => {
    playing = !playing
    schedule()
  }, { signal })
  one<HTMLButtonElement>('[data-reset]').addEventListener('click', () => {
    Object.assign(params, DEFAULTS)
    for (const slider of sliders) {
      const name = slider.dataset.param as keyof Params
      slider.value = String(params[name])
      one<HTMLElement>(`[data-value="${name}"]`).textContent = params[name].toFixed(1)
    }
    restart()
  }, { signal })

  for (const el of all<HTMLElement>('[data-live-only]')) el.hidden = false

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  observer.observe(root)
  document.addEventListener('visibilitychange', schedule, { signal })
  schedule()

  return () => {
    controller.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}

/** Drawing helpers shared by the static picture (build) and the live one (browser). */
import { linkWeight, type Connectivity, type Sample } from './connectivity'
import type { Vec } from './formation'
import { point } from './simulation-stage'

/** Moment of the first frame, in seconds */
export const STILL_TIME = 5
/** Length of the time axis of the chart, in seconds */
export const CHART_SECONDS = 10
/** Top of the value axis of the chart. Larger eigenvalues are cut off. */
export const CHART_TOP = 0.3
/** Space below zero, so that the line at zero is drawn with its full width */
const CHART_FOOT = 0.01
/** Least distance between the two labels, in units of the value axis */
const LABEL_GAP = 0.09

export const translate = (x: Vec) => `translate(${point(x)})`

/** Line from agent i to its target. */
export const tetherOf = (c: Connectivity, i: number) => `M${point(c.agents[i])}L${point(c.targets[i])}`

type Link = { d: string; width: number }

/** All 10 possible links between agents. */
export const linksOf = ({ agents }: Connectivity): Link[] =>
  agents.flatMap((a, i) => agents.slice(i + 1).map((b) => ({
    d: `M${point(a)}L${point(b)}`,
    width: Number((0.07 * linkWeight(a, b)).toFixed(4)),
  })))

/** The chart is drawn in its own units: seconds before now, and eigenvalues. */
export const CHART_VIEW_BOX = `${-CHART_SECONDS} ${-CHART_TOP} ${CHART_SECONDS} ${CHART_TOP + CHART_FOOT}`

export function chartPath(history: Sample[], key: 'lambda2' | 'lambda3'): string {
  const now = history[history.length - 1].t
  return 'M' + history.map((s) => point([s.t - now, s[key]])).join('L')
}

/** Distance of a value from the top of the chart, for the labels beside it. */
export const chartHeight = (value: number) =>
  `${((100 * (CHART_TOP - value)) / (CHART_TOP + CHART_FOOT)).toFixed(1)}%`

/** Heights of the labels of lambda_2 and lambda_3: at the ends of their lines, but never over each other. */
export function labelHeights({ lambda2, lambda3 }: Sample): [string, string] {
  const low = Math.min(lambda2, CHART_TOP - LABEL_GAP)
  const high = Math.max(Math.min(lambda3, CHART_TOP), low + LABEL_GAP)
  return [chartHeight(low), chartHeight(high)]
}

/** In a split network, lambda_2 is zero up to rounding. */
export const isConnected = ({ lambda2 }: Sample) => lambda2 > 1e-9

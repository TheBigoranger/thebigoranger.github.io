/** Drawing helpers shared by the static picture (build) and the live one (browser). */
import { LEADER_LINKS, N, linkWeight, type Formation } from './formation'
import { point } from './simulation-stage'

export const AGENT_RADIUS = 0.15
/** Moment of the first frame, in seconds */
export const STILL_TIME = 29.6

export type Link = { d: string; width: number }

/** All 15 possible links between agents. */
export function linksOf(f: Formation): Link[] {
  const links: Link[] = []
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const w = linkWeight(f.agents[i], f.agents[j])
      links.push({ d: `M${point(f.agents[i])}L${point(f.agents[j])}`, width: Number((0.085 * w).toFixed(3)) })
    }
  }
  return links
}

export const leaderLinks = (f: Formation) =>
  LEADER_LINKS.map((i) => `M${point(f.leader)}L${point(f.agents[i])}`)

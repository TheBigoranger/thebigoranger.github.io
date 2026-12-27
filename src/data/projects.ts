export type ProjectLink = {
  label: string
  href: string
  external?: boolean
}

export type GitHubRelease = {
  tagName: string
  name: string
  publishedAt: string
  url: string
  source: 'github' | 'fallback'
}

export type ProjectRecord = {
  slug: 'grid-lmia' | 'mcbf' | 'hacker-fab' | 'robosub' | '3d-models'
  title: string
  category: string
  summary: string
  description: string
  tags: string[]
  href: string
  links: ProjectLink[]
  repository?: string
  fallbackRelease?: GitHubRelease
}

export const projects: ProjectRecord[] = [
  {
    slug: 'grid-lmia',
    title: 'GriD-LMIA',
    category: 'Open-source research software',
    summary:
      'A MATLAB/YALMIP assembler for finite certificates of differentiable parameter-dependent LMIs on tensor-product box grids.',
    description:
      'GriD-LMIA represents known data and continuous decision matrices in cell-local Bernstein bases, forms rate-vertex derivatives, and exports finite sufficient conditions to YALMIP.',
    tags: ['MATLAB', 'YALMIP', 'PD-LMI', 'Bernstein polynomials'],
    href: '/project/grid-lmia',
    repository: 'TheBigoranger/GriD-LMIA',
    fallbackRelease: {
      tagName: 'v1.4.0',
      name: 'GriD-LMIA v1.4.0',
      publishedAt: '2026-08-15T02:40:39Z',
      url: 'https://github.com/TheBigoranger/GriD-LMIA/releases/tag/v1.4.0',
      source: 'fallback',
    },
    links: [
      {
        label: 'Documentation',
        href: 'https://www.ethanyxu.com/GriD-LMIA/',
        external: true,
      },
      {
        label: 'GitHub',
        href: 'https://github.com/TheBigoranger/GriD-LMIA',
        external: true,
      },
      {
        label: 'Paper',
        href: 'https://arxiv.org/abs/2608.03175',
        external: true,
      },
      {
        label: 'Releases',
        href: 'https://github.com/TheBigoranger/GriD-LMIA/releases',
        external: true,
      },
    ],
  },
  {
    slug: 'mcbf',
    title: 'Matrix Control Barrier Functions',
    category: 'Safe control',
    summary:
      'Safety filters for constraints written as matrix inequalities. A live simulation shows an example from the paper: five UAVs keep their communication network connected.',
    description:
      'The filter solves a small semidefinite program in the browser, 60 times per second. The paper also reports a flight of the same scenario with five Crazyflie UAVs.',
    tags: ['Control barrier functions', 'Semidefinite programming', 'Multi-agent systems', 'TypeScript'],
    href: '/project/mcbf',
    links: [
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/TAC.2026.3701302',
        external: true,
      },
      {
        label: 'Preprint',
        href: 'https://arxiv.org/abs/2508.11795',
        external: true,
      },
      {
        label: 'Python code',
        href: 'https://github.com/pioong/connectivity_MCBF',
        external: true,
      },
      {
        label: 'Experiment video',
        href: 'https://youtu.be/CuSsAjOmPik',
        external: true,
      },
    ],
  },
  {
    slug: 'hacker-fab',
    title: 'Irvine Hacker Fab',
    category: 'Semiconductor fabrication',
    summary:
      'A student-run lab at UC Irvine that builds low-cost, open-source chipmaking tools: a lithography stepper, a spin coater, and a tube furnace.',
    description:
      'Irvine Hacker Fab is the UC Irvine chapter of the Hacker Fab network. Its lithography stepper has patterned 5-micron features on silicon.',
    tags: ['Photolithography', 'Open hardware', 'Fundraising', 'Mentoring'],
    href: '/project/hacker-fab',
    links: [
      {
        label: 'Team website',
        href: 'https://hackerfab.eng.uci.edu/',
        external: true,
      },
      {
        label: 'Hacker Fab documentation',
        href: 'https://docs.hackerfab.org/home',
        external: true,
      },
    ],
  },
  {
    slug: 'robosub',
    title: 'RoboSub',
    category: 'Underwater robotics',
    summary:
      'An autonomous underwater vehicle that the Underwater Robotics Project at UC Irvine is building for the 2027 RoboSub competition.',
    description:
      'Four student teams (mechanical, electrical, controls, and perception) are turning a BlueROV2 into a vehicle that completes the RoboSub tasks without a pilot.',
    tags: ['BlueROV2', 'ROS 2', 'ArduSub', 'Gazebo'],
    href: '/project/robosub',
    links: [
      {
        label: 'Team website',
        href: 'https://urp.eng.uci.edu/',
        external: true,
      },
      {
        label: 'RoboSub competition',
        href: 'https://robosub.org/',
        external: true,
      },
    ],
  },
  {
    slug: '3d-models',
    title: '3D Models',
    category: 'Mechanical design',
    summary:
      'Interactive previews and downloadable source files for practical 3D-printing projects.',
    description:
      'Inspect supported mesh formats in the browser, measure geometry, and download both printable meshes and available SolidWorks source files.',
    tags: ['Three.js', '3D printing', 'SolidWorks'],
    href: '/project/3d-models',
    links: [{ label: 'Open model browser', href: '/project/3d-models' }],
  },
]

export function getProject(slug: ProjectRecord['slug']): ProjectRecord {
  const project = projects.find((item) => item.slug === slug)
  if (!project) throw new Error('Unknown project: ' + slug)
  return project
}

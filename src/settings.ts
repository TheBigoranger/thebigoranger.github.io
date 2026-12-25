export const profile = {
	fullName: 'Yicheng Xu',
	title: 'Systems Engineer',
	institute: 'Applied Materials',
	research_areas: [
		{title: 'Multi-agent system', description: 'Coordination, consensus, and control of agents that interact over a network, with emphasis on scalability and distributed decision-making.', field: 'MAS'},
		{title: 'Anti-windup control', description: 'Design methods that prevent integrator windup in feedback controllers, so the closed loop stays stable and performs well when actuators saturate.', field: 'AW control'},
		{title: 'Event-triggered Control', description: 'A control strategy that updates signals only when necessary, which reduces communication and computation and keeps the system stable.', field: 'ETC'},
		{title: 'Linear Parameter-Varying Systems', description: 'Dynamic models whose behavior depends on measurable, time-varying parameters, used to design gain-scheduled or robust controllers.', field: 'LPV system'},
		{title: 'Distributed Optimization', description: 'Algorithms with which agents solve a global optimization problem together, using only local information and communication with their neighbors.', field: 'Distributed optimization'},
		{title: 'Control Barrier Function', description:'A formal method for safety. Constraints on the control input, enforced in real time, keep the system trajectories inside a predefined safe set.', field: 'CBF'}		
		// { title: 'Physics', description: 'Brief description of the research interest', field: 'physics' },
	],
}

export const cvPdfUrl = '/CV_YichengXu.pdf'

/** Shown in this order. `icon` is "<Iconify set>:<name>"; browse them at https://icon-sets.iconify.design */
export const social = [
	{ label: 'Email', href: 'mailto:yichex7@uci.edu', icon: 'heroicons:envelope-solid' },
	{ label: 'GitHub', href: 'https://github.com/TheBigoranger', icon: 'fa6-brands:github' },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/yichengxu97/', icon: 'fa6-brands:linkedin-in' },
	{ label: 'Google Scholar', href: 'https://scholar.google.com/citations?hl=en&user=-LrIWdoAAAAJ', icon: 'fa6-brands:google-scholar' },
	{ label: 'ORCID', href: 'https://orcid.org/0009-0008-5478-8004', icon: 'fa6-brands:orcid' },
]

export const template = {
	website_url: 'https://www.ethanyxu.com', // Astro needs to know your site’s deployed URL to generate a sitemap. It must start with http:// or https://
	menu_left: false,
	transitions: true,
	darkTheme: 'dark', // Must also be listed in the daisyUI plugin block of global.css
	postPerPage: 5,
    base: '' // Repository name starting with /
}

export const seo = {
	title: "Yicheng Xu | Systems Engineer in Control & Optimization",
	description: "Research in multi-agent systems, dynamic output feedback, anti-windup control, event-triggered control, distributed optimization, linear parameter-varying systems, and control barrier functions.",
}

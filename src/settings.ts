export const profile = {
	fullName: 'Yicheng Xu',
	title: 'Systems Engineer',
	institute: 'Applied Materials',
	research_areas: [
		{title: 'Multi-agent system', description: 'Study of coordination, consensus, and control of interacting agents operating over networked environments, with emphasis on scalability and distributed decision-making.', field: 'MAS'},
		{title: 'Anti-windup control', description: 'Design methods that prevent integrator windup in feedback controllers, ensuring stability and good performance under actuator saturation.', field: 'AW control'},
		{title: 'Event-triggered Control', description: 'A control strategy that updates signals only when necessary, reducing communication and computation while maintaining system stability.', field: 'ETC'},
		{title: 'Linear Parameter-Varying Systems', description: 'Dynamic models whose behavior depends on measurable, time-varying parameters, enabling systematic gain-scheduled or robust control design.', field: 'LPV system'},
		{title: 'Distributed Optimization', description: 'Algorithms that allow multiple agents to cooperatively solve a global optimization problem using only local information and neighbor communication.', field: 'Distributed optimization'},
		{title: 'Control Barrier Function', description:'A formal method for enforcing safety constraints, ensuring system trajectories remain within predefined safe sets through real-time constraint-based control.', field: 'CBF'}		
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
	description: "Research in multi-agent systems, dynamic output feedback, anti-windup control, event-trigger control, distributed optimization, linear parameter varying system and control barrier function.",
}

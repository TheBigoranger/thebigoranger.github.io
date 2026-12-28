export const links = [
  	{
      text: 'Faryar Jabbari',
      url: 'https://engineering.uci.edu/users/faryar-jabbari',
    },
	{
	  text: 'GriD-LMIA',
	  url: 'https://github.com/TheBigoranger/GriD-LMIA',
	},
  	{
      text: 'Irvine Hacker Fab',
      url: 'https://irvinehackerfab.github.io/hfab-website/',
    },
	{
	  text: 'UROP',
	  url: 'https://ethanyxu.com/UROP',
	},
  	{
      text: 'WhoopyWipes.com',
      url: 'https://whoopywipes.com/',
	},
];

/** Summary at the top of the CV PDF. The home page has its own, `intro` in `src/i18n/messages/home.ts`. */
export const selfDescription = {
  text: `Systems Engineer at Applied Materials with a Ph.D. from UC Irvine, advised by Professor Faryar Jabbari. My background is in mechanical engineering, control theory, and optimization, with research on multi-agent systems, anti-windup and event-triggered control, linear parameter-varying systems, and control barrier functions.`,
};

export const experiences = [
	{
		company: 'Applied Materials',
		time: 'Dec 2026 - Present',
		title: 'Systems Engineer III',
		location: 'Santa Clara, CA, USA',
		tag: 'work',
		skills: '',
		description: 'Design, integrate, and validate semiconductor equipment subsystems across hardware, algorithms, and software',
		details: [
			"Design, integrate, and validate semiconductor equipment subsystems across hardware, algorithms, and software",
		],
	},
	{
		company: 'Hacker Fab at UC Irvine',
		time: 'Sep 2024 - Dec 2026',
		title: 'Graduate Student Lead',
		location: '',
		tag: 'academic',
		skills: 'Mentoring, Photolithography, PCB',
		description: 'Led the interdisciplinary student team at <a href="https://irvinehackerfab.github.io/hfab-website/" class="underline text-blue-600" target="_blank" rel="noopener noreferrer">Irvine Hacker Fab</a>, part of the <a href="https://docs.hackerfab.org/home" class="underline text-blue-600" target="_blank" rel="noopener noreferrer">Hacker Fab</a> network',
		details: [
			"Led the student team that built a lithography stepper, a spin coater, and a tube furnace",
			"Patterned 5-micron features on silicon; managed UROP and Calit2 IRT funding",
		],
	},
	{
		company: 'University of California, Irvine',
		time: 'Jan 2022 - Dec 2026',
		title: 'Graduate Student Researcher',
		location: 'Irvine, CA, USA',
		tag: 'academic',
		skills: 'Control, Optimization, MATLAB',
		description: 'Research on control and optimization of constrained multi-agent systems with Professor Faryar Jabbari, including the MATLAB toolbox <a href="https://github.com/TheBigoranger/GriD-LMIA" class="underline text-blue-600" target="_blank" rel="noopener noreferrer">GriD-LMIA</a>',
		details: [
			"Developed distributed output-feedback control for constrained multi-agent systems",
			"Built GriD-LMIA, an open-source MATLAB toolbox for parameter-dependent LMIs",
			"Co-developed Matrix Control Barrier Functions with Caltech, tested on hardware",
		],
	},
	{
		company: 'University of California, Irvine',
		time: 'Sep 2021 - Dec 2026',
		title: 'Teaching Assistant',
		location: 'Irvine, CA, USA',
		tag: 'academic',
		skills: 'Teaching, Communication',
		description: 'Teaching assistant to Professor Faryar Jabbari for MAE 80: Dynamics in fall quarters',
		details: [
			"Supported and graded students in MAE 80: Dynamics with Professor Faryar Jabbari",
		],
	},
	{
		company: 'UCI Engineering Design in Industry Program',
		time: 'Jan 2020 - Mar 2020',
		title: 'Mechanical Engineer',
		location: 'Irvine, CA, USA',
		tag: 'work',
		skills: 'Arduino, SolidWorks, 3D printing',
		description: 'Led development of a personal hygiene device, detailed in <a href="https://projects.eng.uci.edu/projects/2021-2022/edi-whoopy-wipes" class="underline text-blue-600" target="_blank" rel="noopener noreferrer">EDI Whoopy Wipes</a> and later commercialized at <a href="https://whoopywipes.com/" class="underline text-blue-600" target="_blank" rel="noopener noreferrer">WhoopyWipes.com</a>',
		details: [
			"Led development of a hot, damp, sanitized towelette device, later commercialized (WhoopyWipes.com)",
		],
	},
	{
		company: 'UCI Engineering Design in Industry Program',
		time: 'Sep 2019 - Dec 2019',
		title: 'Mechanical Engineer',
		location: 'Irvine, CA, USA',
		tag: 'work',
		skills: 'Signal processing, SolidWorks',
		description: 'Developed a hands-free, noninvasive clinical device for blood vessel visualization',
		details: [
			"Developed a hands-free, noninvasive clinical device for blood vessel visualization",
		],
	},
	{
		company: 'PricewaterhouseCoopers',
		time: 'Sep 2017 - Dec 2017',
		title: 'Strategy Consulting Intern',
		location: 'Shanghai, China',
		tag: 'work',
		skills: 'Strategy consulting, Communication',
		description: 'Strategy consulting for an electrical and electronics manufacturer',
		details: [
			"Identified market opportunities for an electrical and electronics manufacturer",
		],
	},
	// {
	// 	company: 'Radium Institute (Institut du Radium)',
	// 	time: '1914 - 1934',
	// 	title: 'Director',
	// 	location: 'Paris, France',
	// 	description: 'Led groundbreaking studies on radioactivity and mentored future Nobel Prize laureates.',
	// },
];

export const education = [
	{
		school: 'University of California, Irvine',
		time: 'Sep 2021 - Dec 2026',
		degree: 'Doctor of Philosophy',
		major: 'Mechanical and Aerospace Engineering',
		location: 'CA, USA',
		description: 'Advisor: Faryar Jabbari. Dissertation: Scalable Analysis, Synthesis, and Optimization of Constrained Multi-Agent Systems',
		gpa: '3.941/4.0',
	},
	{
		school: 'University of California, Irvine',
		time: 'Sep 2020 - Jun 2021',
		degree: 'Master of Science',
		major: 'Mechanical and Aerospace Engineering',
		location: 'CA, USA',
		description: '',
		gpa: '4.0/4.0',
	},
	{
		school: 'Southeast University',
		time: 'Aug 2016 - Jun 2020',
		degree: 'Bachelor of Engineering',
		major: 'Automation',
		location: 'Nanjing, China',
		description: 'Fourth-year exchange at UC Irvine',
		gpa: '3.57/4.0',
	},
	// {
	// 	school: 'University of Paris',
	// 	time: '1891 - 1895',
	// 	degree: 'Master’s in Physics and Mathematics',
	// 	location: 'Paris, France',
	// 	description: 'Graduated at the top of her class in physics and second in mathematics.',
	// },
];

// New: presentations / conferences
export const presentations = [
	{
		title: 'Control of Heterogeneous Multi-Agent Systems with Active Leader',
		event: '2026 American Control Conference (ACC)',
		time: 'May 2026',
		location: 'New Orleans, LA, USA',
		link: 'https://css.paperplaza.net/conferences/conferences/ACC26/program/',
		linkText: 'Program',
	},
	{
		title: 'Distributed Optimization of the Finite Condition Number of the Laplacian Matrix',
		event: '45th Southern California Control Workshop',
		time: 'Apr 2025',
		location: 'San Diego, CA, USA',
		link: 'http://terrano.ucsd.edu/jorge/sccw/program.html',
		linkText: 'Program',
	},
	{
		title: 'Spline-Based Parameter Varying Output Feedback Synthesis with Improved L2 Gain',
		event: '2024 IEEE 63rd Conference on Decision and Control (CDC)',
		location: 'Milano, Italy',
		time: 'Dec 2024',
		link: 'https://ieeexplore.ieee.org/document/10886461',
		linkText: 'Presented Paper',
	},
	{
		title: 'Distributed Optimization of Network Weights for Improved Performance',
		event: '2024 American Control Conference (ACC)',
		location: 'Toronto, ON, Canada',
		time: 'Jul 2024',
		link: 'https://ieeexplore.ieee.org/document/10644563',
		linkText: 'Presented Paper',
	},
	{
		title: 'Discrete-Time Output Feedback under Bounded Actuators: Single and Multi-Agent Problems',
		event: '2022 IEEE 61st Conference on Decision and Control (CDC)',
		location: 'Cancun, Mexico',
		time: 'Dec 2022',
		link: 'https://ieeexplore.ieee.org/document/9992896',
		linkText: 'Presented Paper',
	},
	{
		title: 'Optimization Algorithm for Power Flow Calculation Using Graph Theory',
		event: '2019 Chinese Intelligent Systems Conference (CISC)',
		location: 'Haikou, China',
		time: 'Oct 2019',
		link: 'https://sias.buaa.edu.cn/info/1007/1281.htm',
		linkText: 'Program',
	},

  	// Example template (fill with real data and remove the comments):
  // {
  //   title: 'Safety-Critical Control of Multi-Agent Systems',
  //   event: 'American Control Conference (ACC)',
  //   time: 'Jul 2024',
  //   location: 'Denver, CO, USA',
  //   link: ' ',
  //   linkText : ' ' ,
  //   // You can use plain text or HTML links here:
  //   description: 'Contributed talk on control barrier functions for multi-agent coordination.',
  // },
];

export const skills = [
	{
		title: 'Control Theory',
		description: 'Robust control ($H_{\\infty}$, $\\ell_2$ gain, gain scheduling), multi-agent systems, anti-windup, event-triggered control, control barrier functions, nonlinear control, MPC, LQR, PID, system identification (Bode plots)',
	},

	{
		title: 'Optimization',
		description: 'Convex and semidefinite programming, ADMM, augmented Lagrangian, interior-point, Newton methods',
	},

	{
		title: 'Programming Languages',
		description: 'MATLAB, Python, C/C++, Shell, LaTeX, HTML',
	},

	{
		title: 'Mechanical Engineering',
		description: 'CAD (SolidWorks), 3D printing, photolithography, first-principles modeling, Lagrangian mechanics',
	},

	{
		title: 'Electrical Engineering',
		description: 'Microcontrollers (Arduino, STM32, Raspberry Pi), PCB design (Altium Designer, EasyEDA, KiCad), oscilloscopes, soldering, circuits and signals, DSP, AC/DC power systems',
	},
	// {
	// 	title: 'Experimental Techniques',
	// 	description: 'Spectroscopy, Isolation of Radioactive Elements, Radiation Measurement',
	// },
];

export const awards = [
	{
		title: 'Calit2 IRT Graduate Student Mentor Stipend, UC Irvine',
		time: 'Sep 2025 - May 2026',
		skills: 'Mentoring, Project management',
		details: [
			"$1,000 stipend for mentoring in the Calit2 IRT program; coordinated cross-disciplinary work",
		]
	},
	{
		title: 'Provincial Third Prize, National College Mathematical Contest in Modeling',
		time: 'Sep 2018 - Dec 2018',
		skills: 'Modeling, Optimization',
		details: [
			"Led design of a protocol that minimizes RGV robot stop time in an automated warehouse",
		]
	},
	{
		title: 'Excellence Award, 20th Electronic Design Contest, Southeast University',
		time: 'Apr 2018 - Jun 2018',
		skills: 'MCU development (STM32), Circuits',
		details: [
			"Built, in a team, feedback control for DC power under varying load, breadboard to PCB",
		]
	},
	{
		title: 'First Prize, 14th RoboCup, Southeast University',
		time: 'Dec 2017 - Jan 2018',
		skills: 'ROS, Python, Pattern recognition',
		details: [
			"Programmed robot navigation in ROS and object tracking in Python with OpenCV",
		]
	},
];


export const language = [
	{
		'lan' : 'English',
		'efficiency': 'Professional proficiency',
	},
	{
		'lan': 'Mandarin',
		'efficiency': 'Native speaker'
	},

];

export const profileName = 'Yicheng Xu';

export const profileHeadline = 'Systems Engineer';

export const headerContacts = [
	{
		icon: 'Envelope',
		text: 'yichex7@uci.edu',
		url: 'mailto:yichex7@uci.edu',
	},
	{
		icon: 'Phone',
		text: '949 469 1818',
		url: '',
	},
	{
		icon: 'MapMarker',
		text: 'Santa Clara, CA',
		url: '',
	},
	{
		icon: 'Github',
		text: 'TheBigoranger',
		url: 'https://github.com/TheBigoranger',
	},
	{
		icon: 'LinkedinSquare',
		text: 'yichengxu97',
		url: 'https://www.linkedin.com/in/yichengxu97/',
	},
	{
		icon: 'Laptop',
		text: 'Portfolio',
		url: 'https://www.ethanyxu.com',
	},
];

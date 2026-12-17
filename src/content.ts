// All the text on the site lives here. Edit this file to update the page.

export const profile = {
  name: 'Camilla Lo Conte',
  role: 'AI scientist for computational science',
  intro: 'I build machine learning models for chemistry, with expertise in graph neural networks',
  linkedin: 'https://www.linkedin.com/in/camillaloconte/',
  github: 'https://github.com/camiearth',
};

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'contact', label: 'Contact' },
];

export const about = {
  heading: "Hola, I'm Cami",
  paragraphs: [
    "I'm a computational scientist working on AI-driven materials discovery, with a background in chemistry and computational bio\u00adengineering.",
    'In my PhD at ICIQ, I develop machine learning models for sustainable energy materials, where artificial intelligence, chemistry and physics meet.',
    "When I'm not coding, you'll find me outdoors: doing calisthenics, walking or meditating in nature, or surfing. These are my go-to ways to recharge and find inspiration.",
  ],
  education: [
    { title: 'PhD, AI for materials science', place: 'ICIQ, in progress' },
    { title: 'MSc Computational Bioengineering', place: 'Universitat Pompeu Fabra' },
    { title: 'MSc Chemistry', place: 'University of Turin' },
    { title: 'BSc Chemistry', place: 'University of Turin' },
  ],
};

export interface ProjectLink {
  label: string;
  href: string;
}

export const featuredProject = {
  title: 'VibraCLIP',
  summary: 'Identifying molecules from their IR and Raman spectra',
  description:
    'I worked on what happens when one of the two spectra is missing. I introduced a control parameter that simulates missing data, and designed a training strategy that freezes weight updates when IR or Raman spectra are absent, making the model more robust',
  links: [
    { label: 'Read the paper', href: 'https://doi.org/10.1039/D5DD00269A' },
    { label: 'Code on GitHub', href: 'https://github.com/LopezGroup-ICIQ/vibraclip' },
  ] as ProjectLink[],
};

export const projects: {
  key: 'airaware' | 'knowledgeGraph' | 'drugScreening';
  title: string;
  description: string;
  links: ProjectLink[];
}[] = [
  {
    key: 'airaware',
    title: 'AirAware Routes',
    description:
      "A personal project that helps Barcelona's running community find cleaner places and times to run, by analyzing local air pollution levels",
    links: [{ label: 'Code on GitHub', href: 'https://github.com/camiearth/AirAware-Routes' }],
  },
  {
    key: 'knowledgeGraph',
    title: 'Knowledge graph embedding',
    description:
      'A toolkit for building knowledge graphs, generating embeddings and training machine learning models, applied to biomedical research and drug repurposing',
    links: [
      { label: 'Code on GitHub', href: 'https://github.com/camiearth/Graph-Embedding-Toolkit' },
    ],
  },
  {
    key: 'drugScreening',
    title: 'Virtual drug screening',
    description:
      'Screened bioactive compounds against TNF-\u2060α in rheumatoid arthritis, and natural drug candidates for SARS-CoV-2 (MVS-Pharma)',
    links: [],
  },
];

export const experience = [
  {
    period: '2025 to now',
    title: 'PhD researcher',
    place: 'ICIQ, Spain',
    description: 'AI-powered discovery of materials for sustainable energy',
  },
  {
    period: '2024 to 2025',
    title: 'Chemical engineer',
    place: 'Greece',
    description:
      'Applied computational and AI/ML methods to optimize chemical reactions and material properties, ran data analysis and simulations, and led cross-functional projects across the engineering, chemical and pharmaceutical sectors',
  },
  {
    period: '2021',
    title: 'Data analyst',
    place: 'Spain',
    description:
      'Created and managed high-quality annotated datasets to improve AI systems such as virtual assistants and speech recognition, working closely with testing and engineering teams',
  },
];

export const expertise = [
  {
    title: 'AI and machine learning',
    description: 'I develop and apply models to analyze experimental and synthetic data',
    skills: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'Deep learning', 'Graph neural networks'],
  },
  {
    title: 'Chemistry',
    description:
      'A strong background in organic, medicinal and quantum chemistry, and in catalysis',
    skills: ['DFT', 'Molecular dynamics', 'Molecular docking'],
  },
  {
    title: 'Scientific computing',
    description: 'Scientific programming, numerical modeling and data-driven analysis',
    skills: ['Python', 'R', 'MATLAB', 'Linux and HPC', 'SQL', 'MongoDB'],
  },
];

export const contact = {
  heading: 'Get in touch',
  text: 'Connect with me on LinkedIn, or have a look at my code on GitHub',
};

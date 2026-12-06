export type Company = 'Deloitte' | 'Palantir Technologies' | 'NewRocket' | 'Genesys'

export interface Job {
  id: number
  title: string
  company: Company
  location: string
  fullLocation: string
  workMode: 'On-site' | 'Hybrid' | 'Remote'
  postedDays: number
  postedLabel: string
  alumni?: string
  connections?: number
  benefits?: string
  easyApply?: boolean
  promoted?: boolean
  applicants: number
  description: string
}

export const jobs: Job[] = [
  {
    id: 1,
    title: 'AI Agent Builder | Graduate Opportunity in Technology & Transformation',
    company: 'Deloitte',
    location: 'Zurich',
    fullLocation: 'Zurich, Zurich, Switzerland',
    workMode: 'On-site',
    postedDays: 7,
    postedLabel: '1 week ago',
    alumni: '1,215',
    promoted: true,
    applicants: 128,
    description: 'Help us shape the future of work with AI. Join our Technology & Transformation team and build intelligent agents that solve real business challenges. You will work alongside experienced engineers, explore emerging technologies, and bring your ideas to life for our clients.',
  },
  {
    id: 2,
    title: 'Agentic Software Engineer I',
    company: 'Deloitte',
    location: 'New York, NY (Hybrid)',
    fullLocation: 'New York, New York, United States',
    workMode: 'Hybrid',
    postedDays: 3,
    postedLabel: '3 days ago',
    connections: 3,
    applicants: 86,
    description: 'Build the next generation of agentic applications. Collaborate with our AI engineering team to design, develop, and deliver reliable software that connects powerful language models to real-world workflows.',
  },
  {
    id: 3,
    title: 'Forward Deployed Software Engineer',
    company: 'Palantir Technologies',
    location: 'New York, NY (Hybrid)',
    fullLocation: 'New York, New York, United States',
    workMode: 'Hybrid',
    postedDays: 150,
    postedLabel: '5 months ago',
    alumni: '164',
    benefits: 'Vision, 401(k), +2 benefits',
    applicants: 210,
    description: 'Work directly with customers to solve their most important problems. Use your engineering skills to build data-driven applications, turn complex requirements into intuitive products, and deliver meaningful outcomes.',
  },
  {
    id: 4,
    title: 'AI Agent Builder | Graduate Opportunity in Technology & Transformation',
    company: 'Deloitte',
    location: 'Geneva',
    fullLocation: 'Geneva, Geneva, Switzerland',
    workMode: 'On-site',
    postedDays: 7,
    postedLabel: '1 week ago',
    connections: 3,
    applicants: 104,
    description: 'Start your career at the intersection of technology and business. Build AI-powered solutions with our Geneva team and support clients as they transform the way they work.',
  },
  {
    id: 5,
    title: 'AI Engineer-Anthropic-University/Graduate Level - UK',
    company: 'NewRocket',
    location: 'London (Remote)',
    fullLocation: 'London, England, United Kingdom',
    workMode: 'Remote',
    postedDays: 90,
    postedLabel: '3 months ago',
    easyApply: true,
    applicants: 9,
    description: 'Turn your curiosity about AI into a career. Develop thoughtful AI solutions with modern language models, learn from a collaborative team, and help customers automate their everyday work.',
  },
  {
    id: 6,
    title: 'Associate AI/ML Engineer',
    company: 'Genesys',
    location: 'Aille (Hybrid)',
    fullLocation: 'Aille, County Galway, Ireland',
    workMode: 'Hybrid',
    postedDays: 7,
    postedLabel: '1 week ago',
    alumni: '97',
    promoted: true,
    applicants: 62,
    description: 'Create more human customer experiences through AI. Join our machine learning team to build, evaluate, and ship models that power intelligent conversations around the world.',
  },
  {
    id: 7,
    title: 'AI Engineer-Anthropic-University/Graduate Level',
    company: 'NewRocket',
    location: 'Amsterdam (Remote)',
    fullLocation: 'Amsterdam, North Holland, Netherlands',
    workMode: 'Remote',
    postedDays: 1,
    postedLabel: '1 day ago',
    easyApply: true,
    connections: 2,
    applicants: 7,
    description: 'Build useful AI experiences with a global team. Explore agentic workflows, write production-quality Python, and develop your skills through hands-on projects and mentorship.',
  },
]

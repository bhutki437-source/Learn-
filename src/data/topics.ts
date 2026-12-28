import type { ScienceSubject } from '../types/lesson';

export interface CuratedTopic {
  title: string;
  subject: ScienceSubject;
  description: string;
  estimatedTime: string;
  defaultDifficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface SubjectCollection {
  subject: ScienceSubject;
  tagline: string;
  image?: string;
  topicCount: number;
  accentClass: string;
  keyAreas: string[];
}

export const POPULAR_TOPICS: CuratedTopic[] = [
  {
    title: 'Photosynthesis',
    subject: 'Biology',
    description: 'How green plants turn sunlight, water, and carbon dioxide into chemical energy.',
    estimatedTime: '6 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: "Newton's Laws of Motion",
    subject: 'Physics',
    description: 'The three foundational rules governing force, mass, acceleration, and action-reaction.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'DNA Replication',
    subject: 'Biology',
    description: 'How cells accurately copy their genetic instructions before dividing.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Chemical Bonding',
    subject: 'Chemistry',
    description: 'Why atoms share or transfer electrons through ionic, covalent, and metallic bonds.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Pythagorean Theorem & Trigonometry',
    subject: 'Mathematics',
    description: 'Relationships between triangle sides and angles used across geometry and physics.',
    estimatedTime: '6 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'How Neural Networks Learn',
    subject: 'Computer Science',
    description: 'Layers, weights, loss functions, and backpropagation explained intuitively.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Intermediate',
  },
];

export const EXPLORE_TOPICS: CuratedTopic[] = [
  ...POPULAR_TOPICS,
  {
    title: 'Quantum Superposition',
    subject: 'Physics',
    description: 'How quantum systems occupy combined probability states before measurement.',
    estimatedTime: '9 min lesson',
    defaultDifficulty: 'Advanced',
  },
  {
    title: 'Thermodynamics & Entropy',
    subject: 'Physics',
    description: 'Heat flow, energy conservation, and why disorder increases in isolated systems.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Electromagnetic Spectrum',
    subject: 'Physics',
    description: 'From radio waves to gamma rays: wavelength, frequency, and energy relationships.',
    estimatedTime: '6 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'Acids, Bases, and pH Scale',
    subject: 'Chemistry',
    description: 'Proton donors, acceptors, neutralization reactions, and logarithmic pH measurement.',
    estimatedTime: '6 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'Periodic Table Trends',
    subject: 'Chemistry',
    description: 'Patterns in atomic radius, electronegativity, and ionization energy across groups.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Electrochemistry & Batteries',
    subject: 'Chemistry',
    description: 'How redox reactions drive electric current inside galvanic and lithium-ion cells.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Advanced',
  },
  {
    title: 'Cellular Respiration & ATP',
    subject: 'Biology',
    description: 'Glycolysis, the Krebs cycle, and oxidative phosphorylation in energy production.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Human Circulatory System',
    subject: 'Biology',
    description: 'Heart chambers, blood vessels, oxygen transport, and pressure regulation.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'CRISPR Gene Editing',
    subject: 'Biology',
    description: 'How guide RNA and Cas9 locate and edit specific DNA sequences.',
    estimatedTime: '9 min lesson',
    defaultDifficulty: 'Advanced',
  },
  {
    title: 'Derivatives & Rate of Change',
    subject: 'Mathematics',
    description: 'Understanding slopes of curves, limits, and instantaneous change visually.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Probability & Bayes Theorem',
    subject: 'Mathematics',
    description: 'How to update prior beliefs accurately when new evidence arrives.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'Matrices & Linear Transformations',
    subject: 'Mathematics',
    description: 'How grids of numbers stretch, rotate, and map vectors in space.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Advanced',
  },
  {
    title: 'Data Structures & Big-O Notation',
    subject: 'Computer Science',
    description: 'Arrays, hash maps, trees, and how algorithmic efficiency scales with input size.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Intermediate',
  },
  {
    title: 'How the Internet & TCP/IP Work',
    subject: 'Computer Science',
    description: 'Packets, DNS lookup, routing, and reliable handshakes behind every webpage.',
    estimatedTime: '6 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'Public-Key Cryptography (RSA)',
    subject: 'Computer Science',
    description: 'Prime factorization and modular arithmetic keeping online communication private.',
    estimatedTime: '9 min lesson',
    defaultDifficulty: 'Advanced',
  },
  {
    title: 'The Greenhouse Effect & Climate',
    subject: 'General Science',
    description: 'Infrared absorption, atmospheric feedback loops, and Earth’s energy balance.',
    estimatedTime: '6 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'Plate Tectonics & Earthquakes',
    subject: 'General Science',
    description: 'Mantle convection driving continents, mountain building, and seismic waves.',
    estimatedTime: '7 min lesson',
    defaultDifficulty: 'Beginner',
  },
  {
    title: 'How Stars Form & Die',
    subject: 'General Science',
    description: 'Nuclear fusion in stellar cores, supernovae, neutron stars, and black holes.',
    estimatedTime: '8 min lesson',
    defaultDifficulty: 'Intermediate',
  },
];

export const SUBJECT_COLLECTIONS: SubjectCollection[] = [
  {
    subject: 'Physics',
    tagline: 'Motion, energy, waves, optics, and quantum systems.',
    image: '/src/assets/images/subject_physics_1798429609251.jpg',
    topicCount: 4,
    accentClass: 'text-blue-600 dark:text-blue-400',
    keyAreas: ['Mechanics', 'Thermodynamics', 'Waves & Optics', 'Quantum Physics'],
  },
  {
    subject: 'Chemistry',
    tagline: 'Atoms, bonding, reactions, equilibrium, and materials.',
    image: '/src/assets/images/subject_chemistry_1798429609669.jpg',
    topicCount: 3,
    accentClass: 'text-indigo-600 dark:text-indigo-400',
    keyAreas: ['Bonding', 'Acids & Bases', 'Periodic Trends', 'Electrochemistry'],
  },
  {
    subject: 'Biology',
    tagline: 'Cells, genetics, human physiology, and ecosystems.',
    topicCount: 4,
    accentClass: 'text-violet-600 dark:text-violet-400',
    keyAreas: ['Cell Biology', 'Genetics', 'Human Body', 'Biotechnology'],
  },
  {
    subject: 'Mathematics',
    tagline: 'Geometry, calculus, probability, and linear algebra.',
    image: '/src/assets/images/subject_math_cs_1798429609803.jpg',
    topicCount: 3,
    accentClass: 'text-sky-600 dark:text-sky-400',
    keyAreas: ['Trigonometry', 'Calculus', 'Probability', 'Linear Algebra'],
  },
  {
    subject: 'Computer Science',
    tagline: 'Algorithms, networks, security, and machine learning.',
    topicCount: 3,
    accentClass: 'text-indigo-700 dark:text-indigo-300',
    keyAreas: ['Data Structures', 'Networking', 'Cryptography', 'Machine Learning'],
  },
  {
    subject: 'General Science',
    tagline: 'Earth systems, climate science, and astrophysics.',
    topicCount: 3,
    accentClass: 'text-purple-600 dark:text-purple-400',
    keyAreas: ['Earth Science', 'Climate', 'Astronomy', 'Ecology'],
  },
];

export const HERO_IMAGE_PATH = '/src/assets/images/hero_science_lab_1798429608677.jpg';

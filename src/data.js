// ─────────────────────────────────────────────────────────────
//  All the content on the site lives here.
//  To add a project, copy one object in `projects` and edit it.
//  `metric` and `links` are optional.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Pavan S',
  location: 'Kollam, Kerala',
  timezone: 'Asia/Kolkata',
  email: 'pavansabu11@gmail.com',
  github: 'https://github.com/pAvAn-SaBu',
  linkedin: 'https://www.linkedin.com/in/0pavan-s0/',
  resume: '/Pavan_S_Resume.pdf',
  focus: 'ML · DL · CV · NLP',
  summary:
    'I work on machine learning and deep learning, mostly applied research: taking a messy real-world problem, framing it well, and building a model that holds up outside the notebook. I also have some exposure to robotics automation and the basics of cybersecurity.',
}

export const projects = [
  {
    title: 'Optimal Qubit Routing with Reinforcement Learning',
    period: 'Sep – Oct 2026',
    metric: { value: '−11.2%', label: 'SWAP gates vs. SABRE' },
    summary:
      'Framed qubit routing as an MDP with a cost per SWAP and trained a Double DQN to route circuits on real chip topologies.',
    points: [
      'Used 11.2% fewer SWAP gates than Qiskit’s SABRE router on 390 test circuits across 13 chip topologies.',
      'Trained a Double DQN in PyTorch on 8 chip topologies.',
      'Cut SWAPs by 11.5% on 4 larger chips unseen in training; every routed circuit passed an independent verifier.',
    ],
    tags: ['PyTorch', 'Double DQN', 'Qiskit', 'Quantum'],
    areas: ['RL', 'Quantum'],
    links: [],
  },
  {
    title: 'Trimodal Vaccine-Meme Misinformation Detection',
    period: 'Mar – May 2026',
    metric: { value: '3', label: 'signals fused' },
    summary:
      'A meme classifier that reads the image, reads the caption, and then checks the claim against public-health sources with an agentic RAG loop.',
    points: [
      'Built a multimodal classifier combining CLIP image and RoBERTa text encoders.',
      'Built an agentic RAG module that cross-checks meme claims against public-health sources.',
      'Designed the fusion layer that merges image and caption embeddings for end-to-end classification.',
    ],
    tags: ['CLIP', 'RoBERTa', 'Agentic RAG', 'LangChain'],
    areas: ['NLP', 'Vision', 'GenAI'],
    links: [],
  },
  {
    title: 'Lightweight 3D Ventricular Segmentation',
    period: 'Oct – Dec 2025',
    metric: { value: '0.80', label: 'Dice on fetal MRI' },
    summary:
      'Segmenting fetal brain ventricles in 3D MRI to help detect ventriculomegaly, with an eye on keeping the model small.',
    points: [
      'Reached a 0.80 Dice score with a patch-based 3D nnU-Net.',
      'Built preprocessing and sliding-window inference for full 3D volumes, with automated atrial width measurement.',
      'Benchmarked lightweight CNN-Transformer models against a larger teacher network on accuracy versus compute.',
    ],
    tags: ['nnU-Net', '3D CNN', 'Medical imaging'],
    areas: ['Vision', 'Medical'],
    links: [],
  },
]

export const publications = [
  {
    title: 'Portable Real-Time Sign Language Mediator with Embedded Machine Learning',
    venue: 'SmartCom 2026 · 10th Intl. Conference on Smart Trends in Computing and Communications',
    detail: 'Pune, India · Jan 2026 · Springer Nature',
    year: '2026',
  },
]

export const education = [
  {
    place: 'Amrita Vishwa Vidyapeetham, Amritapuri',
    what: 'B.Tech, Computer Science & Engineering (AI)',
    note: 'CGPA 9.0',
    period: '2023 – now',
  },
  {
    place: 'Mahatma Gandhi Memorial Model School',
    what: 'Higher Secondary',
    note: 'CGPA 9.5',
    period: '2021 – 2022',
  },
]

export const skills = [
  ['Languages', 'Python, Java, SQL, HTML'],
  ['Frameworks', 'PyTorch, TensorFlow, LangChain, Spark'],
  ['Tools', 'Git, Linux'],
  ['Areas', 'Deep learning, computer vision, NLP, generative AI, IoT'],
]

export const certifications = [
  { title: 'Hands-on Deep Learning Project with TensorFlow', by: 'DeepLearning.AI', date: 'Aug 2025' },
  { title: 'Neural Networks and Deep Learning', by: 'DeepLearning.AI', date: 'Feb 2025' },
]

// Phrases cycled by the typewriter in the hero: "I build ___"
export const roles = [
  'reinforcement learning agents.',
  'computer vision models.',
  'multimodal NLP systems.',
  'medical imaging pipelines.',
]

// Numbers shown in the stats strip under the hero.
export const stats = [
  { value: '3', label: 'research projects' },
  { value: '1', label: 'Springer publication' },
  { value: '9.0', label: 'CGPA at Amrita' },
  { value: '11.2%', label: 'fewer SWAPs than SABRE' },
]

import type { Project } from './contracts'

export const profile = {
  name: 'Aditya Nigam',
  handle: 'tetsuyakaito',
  intro: 'I’m a first-year computer science student at SRM University. I make pictures out of text and build tools for open source.',
  about: [
    'I’m studying for a B.Tech in Computer Science and Engineering with a focus on AI and machine learning. I’m curious about Linux, and I like learning by taking small ideas apart.',
    'One of those ideas was a wallpaper made of moving text. It got me measuring how much ink a letter takes up on screen. Away from code, I’m into anime, manga, and games.',
  ],
}

export const socials = [
  { label: 'GitHub', url: 'https://github.com/tetsuyakaito' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/tetsuya-chikku/' },
  { label: 'Instagram', url: 'https://www.instagram.com/tetsuya_chikku/' },
]

export const learning = [
  {
    title: 'C programming',
    description: 'I’m practicing pointers, structs, and file handling to understand how a program stores and moves data.',
  },
  {
    title: 'Agentic AI',
    description: 'I’m exploring how an agent breaks down a task, chooses a tool, and checks what came back before taking the next step.',
  },
]

// The first three projects get full previews. Additional work appears below.
export const projects: Project[] = [
  {
    name: 'ASCII Wallpaper Engine',
    repo: 'ascii-wallpaper',
    description: 'A Linux preview that draws images and video with colored characters. It measures each glyph in the chosen font to keep light and shadow distinct. Desktop wallpaper integration is still ahead.',
    status: 'In development',
    stack: ['Python', 'Pillow', 'Pygame', 'PyAV'],
    demo: 'https://github.com/tetsuyakaito/ascii-wallpaper#in-action',
    demoLabel: 'See demo',
    image: 'landscape.svg',
    alt: 'A landscape of a sun over hills, shown as pixels and as a 72 by 24 character grid.',
  },
  {
    name: 'PatchPilot',
    repo: 'patch-pilot',
    description: 'Where do you start on an unfamiliar GitHub issue? For an MLH Hacktoberfest Hack Day, I built a tool that asks Gemma for a plan and checks its quotes against the cited lines in one commit. The fix still needs testing.',
    status: 'Hackathon prototype',
    stack: ['Python', 'Gemma', 'FastAPI', 'React'],
    demo: 'https://github.com/tetsuyakaito/patch-pilot/blob/main/docs/DEMO.md',
    demoLabel: 'Walkthrough',
    image: 'patchpilot.webp',
    alt: 'PatchPilot interface with an issue URL field and workspace for a plan, evidence and checks.',
  },
  {
    name: 'Quantum Kernel SVM',
    repo: 'qff2026-psq2-qsvm',
    description: 'For Qiskit Fall Fest 2026, I compared a six-qubit quantum kernel with a classical support vector machine. With simulated noise, their balanced accuracies were almost identical across the same five validation folds.',
    status: 'Hackathon submission',
    stack: ['Qiskit', 'Python', 'scikit-learn'],
    demo: 'https://tetsuyakaito.github.io/qff2026-psq2-qsvm/',
    demoLabel: 'View results',
    image: 'qsvm',
    alt: 'Five-fold mean balanced accuracy. Ideal quantum kernel 72.90%, noisy quantum kernel 72.66%, classical SVM 72.74%.',
  },
  {
    name: 'Unqueue',
    repo: 'unqueue-Google-Solution-Hunt-',
    description: 'A campus queue prototype with digital tokens and an on-device crowd counter that smooths the count over five readings.',
    status: 'Prototype',
    stack: ['YOLOv8', 'Python', 'Firestore'],
    demo: 'https://github.com/tetsuyakaito/unqueue-Google-Solution-Hunt-/blob/main/unqueue_ui_dark.png',
    demoLabel: 'View screens',
    image: 'unqueue.webp',
    alt: 'Four Unqueue screens for finding a place, checking a crowd, collecting a token and calling the next token.',
  },
  {
    name: 'Sales forecasting',
    repo: 'singularity-ecommerce-sales-forecasting',
    description: 'An experiment comparing four daily revenue forecasts on the last 60 days of sales, with yesterday’s revenue as the baseline.',
    status: 'Completed experiment',
    stack: ['Python', 'pandas', 'scikit-learn'],
    demo: 'https://github.com/tetsuyakaito/singularity-ecommerce-sales-forecasting/blob/main/plots/3_forecast_vs_actual.png',
    demoLabel: 'View plot',
    image: 'forecast.webp',
    alt: 'Four forecasts plotted against the actual daily revenue for a 60-day holdout.',
  },
]

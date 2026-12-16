export type Project = {
  repo: string
  name: string
  description: string
  status: string
  stack: string[]
  demo: string
  demoLabel: string
  image: string
  alt: string
}
export type ActivityEntry = {
  repo: string
  title: string
  url: string
  date: string
}
export type ActivityData = {
  generatedAt: string
  commits: ActivityEntry[]
  created: ActivityEntry[]
  updated: ActivityEntry[]
  contributions: ActivityEntry[]
  projects: Record<string, { pushedAt: string; stars: number; language: string | null }>
}

export const repoUrl = (repo: string) => 'https://github.com/tetsuyakaito/' + repo

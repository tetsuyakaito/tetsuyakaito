import { readFile, rename, writeFile } from 'node:fs/promises'

const owner = 'tetsuyakaito'
const cache = new URL('../src/data/activity.json', import.meta.url)
const tutorial = 'skills-introduction-to-github'
const shortName = (slug) => slug.startsWith(owner + '/') ? slug.slice(owner.length + 1) : slug
const summary = (text) => {
  const first = text.split(/\r?\n/)[0].trim().replace(/\s+/g, ' ')
  if (first.length <= 110) return first
  const shortened = first.slice(0, 109).replace(/\s+\S*$/, '')
  return /[.!?]$/.test(shortened) ? shortened : shortened + '…'
}
const iso = (value) => new Date(value).toISOString()

async function github(path) {
  const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN
  const res = await fetch('https://api.github.com/' + path, {
    headers,
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error('GitHub HTTP ' + res.status)
  const data = await res.json()
  if (data.incomplete_results) throw new Error('Incomplete GitHub search')
  return data
}

async function publicRepositories(request) {
  const repos = []
  for (let page = 1; ; page++) {
    const batch = await request(`users/${owner}/repos?type=owner&sort=pushed&per_page=100&page=${page}`)
    repos.push(...batch.filter((repo) => repo.private === false && !repo.fork && repo.size > 0
      && repo.name !== tutorial && repo.pushed_at && repo.owner.login === owner))
    if (batch.length < 100) break
  }
  return repos
}

function recentCommits(items) {
  // A string of small documentation commits should not bury every other project.
  const seen = new Set()
  const counts = new Map()
  const entries = []
  for (const item of items) {
    const repo = item.repository
    if (repo.private !== false || repo.fork || repo.name === tutorial || item.author?.login !== owner) continue
    const title = summary(item.commit.message)
    const key = repo.full_name + ':' + title
    if (!title || seen.has(key) || /^(Initial commit$|Merge pull request #)/i.test(title)) continue
    seen.add(key)
    const count = counts.get(repo.full_name) ?? 0
    counts.set(repo.full_name, count + 1)
    entries.push({
      count, repo: shortName(repo.full_name), title, url: item.html_url, date: iso(item.commit.committer.date),
    })
  }
  const varied = entries.filter((entry) => entry.count < 2)
  return (varied.length >= 6 ? varied : entries).slice(0, 12)
    .map(({ repo, title, url, date }) => ({ repo, title, url, date }))
}

export async function collectActivity(request = github) {
  const repos = await publicRepositories(request)
  const commits = await request(`search/commits?q=author:${owner}+is:public&sort=committer-date&order=desc&per_page=100`)
  const issues = await request(`search/issues?q=author:${owner}+is:public+-user:${owner}&sort=created&order=desc&per_page=30`)

  const recent = (field) => repos.toSorted((a, b) => Date.parse(b[field]) - Date.parse(a[field]))
    .slice(0, 12).map((repo) => ({
      repo: repo.name,
      title: summary(repo.description || repo.language || (repo.name === owner ? 'Profile README' : repo.name)),
      url: repo.html_url,
      date: iso(repo[field]),
    }))

  const contributions = issues.items
    .filter((item) => item.user.login === owner && !item.repository?.private
      && !item.repository_url.startsWith('https://api.github.com/repos/' + owner + '/'))
    .slice(0, 12).map((item) => ({
      repo: item.repository_url.split('/').slice(-2).join('/'),
      title: `${item.pull_request ? 'PR' : 'Issue'} #${item.number} · ${summary(item.title)}`,
      url: item.html_url,
      date: iso(item.created_at),
    }))

  return {
    commits: recentCommits(commits.items),
    created: recent('created_at'),
    updated: recent('pushed_at'),
    contributions,
    projects: Object.fromEntries(repos.map((repo) => [repo.name, {
      pushedAt: iso(repo.pushed_at), stars: repo.stargazers_count, language: repo.language,
    }])),
  }
}

function validActivity(data) {
  return data?.projects && data.created?.length && data.updated?.length && data.commits?.length
    && Object.keys(data.projects).length > 0
    && Object.values(data.projects).every((p) => p && Number.isFinite(Date.parse(p.pushedAt))
      && Number.isInteger(p.stars) && (p.language === null || typeof p.language === 'string'))
    && ['commits', 'created', 'updated', 'contributions'].every((key) =>
      Array.isArray(data[key]) && data[key].every((item) => item?.repo && item.title
        && Number.isFinite(Date.parse(item.date)) && /^https:\/\/github\.com\//.test(item.url)))
}

export async function sync(request = github, file = cache) {
  let previous
  try {
    previous = JSON.parse(await readFile(file, 'utf8'))
  } catch {
    // A missing or invalid cache must be rebuilt before deployment.
  }

  let activity
  try {
    activity = await collectActivity(request)
    if (!validActivity(activity)) throw new Error('Invalid GitHub data')
  } catch {
    if (!validActivity(previous) || !Number.isFinite(Date.parse(previous.generatedAt))) {
      throw new Error('GitHub sync failed without a usable local snapshot.')
    }
    console.warn('GitHub unavailable or incomplete. Using the cached public activity.')
    return
  }

  const next = { generatedAt: previous?.generatedAt, ...activity }
  if (Number.isFinite(Date.parse(next.generatedAt)) && JSON.stringify(next) === JSON.stringify(previous)) return
  next.generatedAt = new Date().toISOString()
  const temp = new URL(file.href + '.tmp')
  await writeFile(temp, JSON.stringify(next, null, 2) + '\n')
  await rename(temp, file)
  console.log('Synced public GitHub activity.', {
    commits: activity.commits.length,
    repositories: Object.keys(activity.projects).length,
    contributions: activity.contributions.length,
  })
}

if (import.meta.main) await sync()

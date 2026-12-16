import { useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { profile } from '../config'
import { repoUrl, type ActivityData } from '../contracts'
import snapshot from '../data/activity.json'
import { Command, Reveal } from './Command'
import './Activity.css'

// The scheduled sync retains the last good snapshot when GitHub is unavailable.
const activity: ActivityData = snapshot
const filters = [
  ['commits', 'Commits'],
  ['created', 'New repos'],
  ['updated', 'Updated'],
  ['contributions', 'Contributions'],
] as const
type Filter = typeof filters[number][0]
const initialCount = 5
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
})

function DateStamp({ value }: { value: string }) {
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return null
  return <time dateTime={value}>{dateFormat.format(date)}</time>
}

export function Activity() {
  const [filter, setFilter] = useState<Filter>('commits')
  const [expanded, setExpanded] = useState(false)
  const entries = activity[filter] ?? []
  const visible = expanded ? entries : entries.slice(0, initialCount)

  return (
    <section id="activity" className="wrap section" aria-labelledby="activity-title">
      <Command text="git log --oneline" />
      <Reveal>
        <div className="activity-heading">
          <h2 id="activity-title">Recent activity</h2>
          <div className="activity-filters" role="group" aria-label="Filter GitHub activity">
            {filters.map(([key, label]) => (
              <button
                type="button"
                key={key}
                aria-pressed={key === filter}
                aria-controls="activity-log"
                onClick={() => {
                  if (key !== filter) {
                    setFilter(key)
                    setExpanded(false)
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div id="activity-log">
          <p className="sr-only" role="status">
            {filters.find(([key]) => key === filter)?.[1]} · Showing {visible.length} of {entries.length} entries
          </p>
          {visible.length ? (
            <ul className="activity-list" role="list">
              {visible.map(({ repo, date, title, url }) => {
                const repository = repo.includes('/') ? 'https://github.com/' + repo : repoUrl(repo)
                const summary = <><span>{title}</span><ArrowUpRight size={17} aria-hidden="true" /></>
                if (url === repository) {
                  return (
                    <li key={url}>
                      <a className="activity-row" href={url}>
                        <DateStamp value={date} />
                        <span className="activity-repo">{repo}</span>
                        <span className="activity-source">{summary}</span>
                      </a>
                    </li>
                  )
                }
                return (
                  <li key={url} className="activity-row">
                    <DateStamp value={date} />
                    <a className="activity-repo" href={repository}>{repo}</a>
                    <a className="activity-source" href={url}>{summary}</a>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="activity-empty">
              No entries in this snapshot. <a href={'https://github.com/' + profile.handle}>View GitHub</a>
            </p>
          )}
        </div>
        <div className="activity-foot">
          {entries.length > initialCount && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="activity-log"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Show less' : 'Show more'}
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          )}
          {activity.generatedAt && <span>GitHub snapshot · <DateStamp value={activity.generatedAt} /></span>}
        </div>
      </Reveal>
    </section>
  )
}

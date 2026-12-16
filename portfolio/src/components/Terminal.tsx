import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CornerDownLeft, SquareTerminal, X } from 'lucide-react'
import { learning, profile, projects, socials } from '../config'
import { repoUrl, type ActivityEntry } from '../contracts'
import activity from '../data/activity.json'
import './console.css'

const commands = ['help', 'whoami', 'about', 'projects', 'learning', 'git log', 'contact', 'clear']
const commits: ActivityEntry[] = activity.commits.slice(0, 5)
const aliases = new Map([
  ['cat about.md', 'about'],
  ['ls projects/', 'projects'],
  ['ls projects', 'projects'],
  ['cat learning.md', 'learning'],
  ['git log --oneline', 'git log'],
])

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

function Result({ command, run }: { command: string; run: (command: string) => void }) {
  switch (aliases.get(command) ?? command) {
    case 'help':
      return (
        <div className="terminal-options">
          {commands.map(name => <button type="button" key={name} onClick={() => run(name)}>{name}</button>)}
        </div>
      )
    case 'whoami':
      return <p><strong>{profile.name}</strong> · {profile.intro}</p>
    case 'about':
      return profile.about.map(line => <p key={line}>{line}</p>)
    case 'projects':
      return projects.map(project => (
        <p key={project.repo}>
          <a href={repoUrl(project.repo)}>{project.name}</a> · {project.status}
        </p>
      ))
    case 'learning':
      return learning.map(item => <p key={item.title}><strong>{item.title}</strong> · {item.description}</p>)
    case 'git log':
      return commits.length ? commits.map(commit => (
        <p key={commit.url}>
          <time dateTime={commit.date}>{commit.date.slice(0, 10)}</time>{' '}
          <a href={commit.url}>{commit.repo}</a> · {commit.title}
        </p>
      )) : <p>No recent commits in the current snapshot.</p>
    case 'contact':
      return <div className="terminal-options">{socials.map(link => (
        <a key={link.url} href={link.url}>{link.label}</a>
      ))}</div>
    default:
      return <p>Unknown command. Try <button type="button" onClick={() => run('help')}>help</button>.</p>
  }
}

export function Terminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const output = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [history, setHistory] = useState<{ id: number; text: string }[]>([])
  const [draft, setDraft] = useState('')
  const [index, setIndex] = useState<number | null>(null)
  const value = index === null ? draft : (history[index]?.text ?? draft)

  useEffect(() => {
    const node = dialog.current
    if (!open || !node) return
    const trigger = document.activeElement
    node.showModal()
    input.current?.focus({ preventScroll: true })
    return () => {
      node.close()
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    const node = output.current
    if (open && node) node.scrollTop = node.scrollHeight
  }, [open, history])

  function edit(text: string) {
    setDraft(text)
    setIndex(null)
  }

  function run(text: string) {
    const command = normalize(text)
    if (!command) return
    setHistory(previous => [
      ...previous.slice(-49),
      { id: (previous[previous.length - 1]?.id ?? 0) + 1, text: command },
    ])
    edit('')
    input.current?.focus({ preventScroll: true })
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      setIndex(Math.max(0, (index ?? history.length) - 1))
    } else if (event.key === 'ArrowDown' && index !== null) {
      event.preventDefault()
      setIndex(index + 1 < history.length ? index + 1 : null)
    } else if (event.key === 'Tab' && value.trim()) {
      // Leave Tab free for keyboard navigation once a command is complete.
      const prefix = normalize(value)
      const match = [...commands, ...aliases.keys()].find(name => name.startsWith(prefix))
      if (match && match !== value) {
        event.preventDefault()
        edit(match)
      }
    }
  }

  // Clearing the screen keeps the command history available to the arrow keys.
  const first = history.map(entry => entry.text).lastIndexOf('clear') + 1
  return (
    <dialog
      ref={dialog}
      className="portfolio-terminal"
      aria-labelledby="terminal-title"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="terminal-panel">
        <div className="terminal-bar">
          <SquareTerminal size={17} aria-hidden="true" />
          <span id="terminal-title">Portfolio terminal</span>
          <button type="button" onClick={onClose} aria-label="Esc to close terminal" aria-keyshortcuts="Escape">
            <kbd>Esc</kbd><X size={17} aria-hidden="true" />
          </button>
        </div>
        <div ref={output} role="log" aria-label="Command output" tabIndex={0} className="terminal-log">
          {history.length === 0 && (
            <p>Enter <button type="button" onClick={() => run('help')}>help</button> to list commands.</p>
          )}
          {history.slice(first).map(entry => (
            <div className="terminal-entry" key={entry.id}>
              <p><span aria-hidden="true">$ </span>{entry.text}</p>
              <Result command={entry.text} run={run} />
            </div>
          ))}
        </div>
        <form onSubmit={event => { event.preventDefault(); run(value) }}>
          <span aria-hidden="true">$</span>
          <input
            ref={input}
            aria-label="Terminal command"
            aria-describedby="terminal-tips"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={160}
            value={value}
            onChange={event => edit(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <button type="submit" aria-label="Run command"><CornerDownLeft size={17} aria-hidden="true" /></button>
        </form>
        <div id="terminal-tips">Tab to complete · ↑ ↓ for history</div>
      </div>
    </dialog>
  )
}

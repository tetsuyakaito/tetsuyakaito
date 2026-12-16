import { useState } from 'react'
import { ArrowUpRight, ChevronsLeftRight, Plus } from 'lucide-react'
import { projects, socials } from '../config'
import { repoUrl, type ActivityData, type Project } from '../contracts'
import activity from '../data/activity.json'
import { Command, Reveal } from './Command'
import './projects.css'

const preview = import.meta.env.BASE_URL + 'previews/'
const metadata: ActivityData['projects'] = activity.projects

// Display the two 432 × 240 panels from the project's original 960 × 376 SVG.
function Comparison({ project }: { project: Project }) {
  const [split, setSplit] = useState(42)
  return (
    <div className="compare">
      <div className="samples" role="img" aria-label={project.alt}>
        <img className="characters" src={preview + project.image} alt="" loading="lazy" />
        <div className="pixels" style={{clipPath: 'inset(0 ' + (100 - split) + '% 0 0)'}}>
          <img src={preview + project.image} alt="" loading="lazy" />
        </div>
      </div>
      <div className="compare-handle" style={{ left: split + '%' }}><ChevronsLeftRight size={18} /></div>
      <input aria-label="Compare pixels with ASCII" type="range" value={split}
        aria-valuetext={split + '% original, ' + (100 - split) + '% ASCII'}
        onChange={e => setSplit(e.currentTarget.valueAsNumber)} />
      <div className="compare-labels" aria-hidden="true"><span>Pixels</span><span>ASCII</span></div>
    </div>
  )
}

// Reported training-only estimates in qff2026-psq2-qsvm/results.md.
function Benchmarks({ alt }: { alt: string }) {
  const order = [4, 0, 2, 5, 1, 3]
  return (
    <div className="benchmark" role="img" aria-label={alt}>
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="93" fill="none" stroke="currentColor" strokeDasharray="1 5" />
        <circle r="54" fill="none" stroke="currentColor" strokeDasharray="2 6" />
        <polygon points="0,-75 65,-37.5 65,37.5 0,75 -65,37.5 -65,-37.5" stroke="currentColor" strokeWidth="1.7" fill="none" />
        {order.map((qubit, i) => (
          <g key={qubit} transform={'rotate('+ i*60 + ') translate(0 -75) rotate(' + -i*60 + ')'}>
            <circle r="12" fill={i === 0 ? 'var(--red)' : 'currentColor'} />
            <text y="4" textAnchor="middle" fontSize="13" fill="var(--bg)">{qubit}</text>
          </g>
        ))}
        <text fontSize="22" textAnchor="middle" y="6" fill="currentColor">QSVM</text>
      </svg>
      <div>
        <p>Balanced accuracy</p>
        <dl>
          <div><dt>Ideal</dt><dd>72.90%</dd></div>
          <div><dt>Noisy</dt><dd>72.66%</dd></div>
          <div><dt>Classical</dt><dd>72.74%</dd></div>
        </dl>
        <p>5-fold validation</p>
      </div>
    </div>
  )
}

function Preview({ project }: { project: Project }) {
  if (project.repo === 'ascii-wallpaper') return <Comparison project={project} />
  if (project.image === 'qsvm') return <Benchmarks alt={project.alt} />
  return (
    <a className="project-image" href={preview + project.image}>
      <img src={preview + project.image} alt={project.alt} loading="lazy" decoding="async" />
    </a>
  )
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const pushed = metadata[project.repo]?.pushedAt
  return (
    <article className="work">
      <div className="work-copy">
        <div className="work-meta">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span aria-hidden="true">/</span>
          {project.status}
        </div>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <ul className="tags flex flex-wrap" aria-label="Technologies">
          {project.stack.map(item => <li key={item}>{item}</li>)}
        </ul>
        <div className="work-links flex flex-wrap items-center gap-x-6">
          <a className="quiet" href={repoUrl(project.repo)} aria-label={'Repository for ' + project.name + ' on GitHub'}>
            Repository <ArrowUpRight size={15} />
          </a>
          <a className="quiet" href={project.demo}>{project.demoLabel} <ArrowUpRight size={15} /></a>
        </div>
      </div>
      <figure className="work-sample">
        <Preview project={project} />
        {pushed && <figcaption>Last push <time dateTime={pushed}>{pushed.slice(0,10)}</time></figcaption>}
      </figure>
    </article>
  )
}

export function Projects() {
  return (
    <section className="wrap section" id="projects" aria-labelledby="work-title">
      <Command text="ls projects/" />
      <div className="work-heading flex items-baseline justify-between flex-wrap gap-x-6">
        <h2 id="work-title">Selected work</h2>
        <a href={socials[0].url + '?tab=repositories'} className="quiet">All repositories <ArrowUpRight size={16} /></a>
      </div>
      {projects.slice(0,3).map((project, i) => (
        <Reveal key={project.repo}><ProjectRow project={project} index={i} /></Reveal>
      ))}
      {projects.slice(3).map((project,i) => (
        <details key={project.repo} className="extra-work">
          <summary>
            <span className="work-meta">{String(i+4).padStart(2, '0')}</span>
            {project.name}
            <Plus size={20} aria-hidden="true" />
          </summary>
          <ProjectRow project={project} index={i+3} />
        </details>
      ))}
    </section>
  )
}

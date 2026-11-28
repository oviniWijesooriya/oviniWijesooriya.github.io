// Experience as tabs, education as a staircase and skills in a spotlight.
// Fields for all three are in admin/schema.js.
import { useEffect, useRef, useState } from 'react'

const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/** One group of roles at a time, chosen from the list beside it. */
export function ExperienceTabs({ id, groups }) {
  const [chosen, setChosen] = useState(0)
  const tabs = useRef([])
  const active = Math.min(chosen, groups.length - 1)

  const keys = (e) => {
    const by = ARROWS[e.key]
    if (!by) return
    e.preventDefault()
    const next = (active + by + groups.length) % groups.length
    setChosen(next)
    tabs.current[next].focus()
  }

  return (
    <div className="xp">
      <div className="xp-tabs" role="tablist" aria-label="Kinds of experience" onKeyDown={keys}>
        {groups.map((group, i) => (
          <button
            key={i}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setChosen(i)}
          >
            <span>{group.label}</span>
            <small>{group.items?.length || 0}</small>
          </button>
        ))}
      </div>

      {/* the panels share one space, so the page does not jump when another is chosen */}
      <div className="xp-panels">
        {groups.map((group, i) => (
          <div key={i} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} className={`xp-panel ${i === active ? 'is-on' : ''}`}>
            <ul>
              {(group.items || []).map((item, j) => (
                <li key={j} style={{ '--i': j }}>
                  <span className="xp-when">{item.when}</span>
                  <h3>{item.role}</h3>
                  <p>{item.org}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Each stage of study is a step up from the one before. Entries are listed newest first in the dashboard. */
export function EducationSteps({ items }) {
  const stairs = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        observer.disconnect()
      },
      { threshold: 0.2 },
    )
    observer.observe(stairs.current)
    return () => observer.disconnect()
  }, [])

  const oldestFirst = [...items].reverse()
  return (
    <ol ref={stairs} className={`stairs ${seen ? 'is-in' : ''}`} style={{ '--n': oldestFirst.length }}>
      {oldestFirst.map((item, i) => (
        <li key={i} className={item.current ? 'is-current' : ''} style={{ '--i': i }}>
          <span className="stair-when">{item.when}</span>
          <h3>{item.title}</h3>
          <p>{item.place}</p>
        </li>
      ))}
    </ol>
  )
}

// languages are also written in their own script
const OWN_NAME = { Sinhala: ['සිංහල', 'si'], Tamil: ['தமிழ்', 'ta'] }

// a round mark with a scalloped edge, like a quality seal on food packaging
const SCALLOPS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  return [32 + 25 * Math.cos(a), 32 + 25 * Math.sin(a)]
})

const Seal = () => (
  <svg className="kit-seal" viewBox="0 0 64 64" aria-hidden="true">
    {SCALLOPS.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="6.4" />
    ))}
    <circle cx="32" cy="32" r="26" />
    <path d="M21 33l8 8 15-17" />
  </svg>
)

/** "English · Fluent" is a name with a level; an entry without a level is a certificate. */
function KitGroup({ group }) {
  const rows = group.items.map((item) => item.split(' · '))
  const levels = rows.some((r) => r.length > 1)
  return (
    <div className={levels ? 'kit-levels' : 'kit-seals'}>
      <h3>{group.label}</h3>
      <ul>
        {rows.map(([name, ...value], i) => {
          if (!levels) {
            return (
              <li key={i}>
                <Seal />
                <span>{name}</span>
              </li>
            )
          }
          const [own, lang] = OWN_NAME[name] || [name]
          return (
            <li key={i}>
              <strong lang={lang}>{own}</strong>
              <span>{[own !== name && name, value.join(' · ')].filter(Boolean).join(', ')}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// Line drawings for the skills. The first pattern found in a skill's name picks its drawing,
// so skills added in the dashboard get one too, or the leaf if nothing fits.
const SKILL_ICONS = [
  // microphone
  [/speak|present|speech/i, 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7'],
  // megaphone
  [/relation|network|outreach/i, 'M3 10v4h4l10 5V5L7 10zM7 14l1.5 6h3L10 15.5M20 9.5a4 4 0 0 1 0 5'],
  // stacked sheets
  [/multi|task|time/i, 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5'],
  // two speech bubbles
  [/communicat|writing|language/i, 'M3 4h12v9H8l-4 3.5V13H3zM18 9h3v8h-1v3.5L16 17h-6v-1'],
  // rising chart
  [/market|social|analy|data|research/i, 'M4 3v17h17M7 15l4-4 3 3 6-7M15.5 7H20v4.5'],
  // laptop
  [/computer|digital|software|\bIT\b/i, 'M5 5h14v11H5zM2.5 19h19M10 9l-2 1.5L10 12M14 9l2 1.5-2 1.5'],
  // clipboard with ticks
  [/project|manag|plan|organi|lead/i, 'M9 4H5v17h14V4h-4M9 2.5h6V6H9zM8 11l1.5 1.5L12 10M14 11.5h2.5M8 16l1.5 1.5L12 15M14 16.5h2.5'],
]
const LEAF = 'M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l9-9'

const SkillIcon = ({ name }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {/* pathLength lets the stylesheet draw the line from start to end */}
    <path d={SKILL_ICONS.find(([pattern]) => pattern.test(name))?.[1] || LEAF} pathLength="1" />
  </svg>
)

/**
 * One skill at a time in large, its drawing traced beside it, with every skill listed underneath.
 * It moves on by itself while on screen; it waits under the mouse or keyboard, and can be paused.
 */
function SkillStage({ group }) {
  const box = useRef(null)
  const [chosen, setChosen] = useState(0)
  const [seen, setSeen] = useState(false)
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const n = group.items.length
  const active = Math.min(chosen, n - 1)
  const auto = n > 1 && !reduced

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={box}
      className={`skill-stage ${!seen || hover || focus || paused ? 'is-held' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => setFocus(e.target.matches(':focus-visible'))}
      onBlur={() => setFocus(false)}
    >
      {/* only a picture of what the buttons below already say */}
      <div className="skill-show" aria-hidden="true" key={active}>
        <p>{group.items[active]}</p>
        <SkillIcon name={group.items[active]} />
      </div>

      <ul className="skill-picks" aria-label={group.label}>
        {group.items.map((item, i) => (
          <li key={i}>
            <button type="button" aria-pressed={i === active} onClick={() => setChosen(i)}>
              {item}
              {auto && i === active && <i className="skill-run" onAnimationEnd={() => setChosen((active + 1) % n)} />}
            </button>
          </li>
        ))}
        {auto && (
          <li className="skill-pause">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the skills' : 'Pause the skills'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={paused ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'} />
              </svg>
            </button>
          </li>
        )}
      </ul>
    </div>
  )
}

/** A spotlight on the skills, with certificates and languages underneath. */
export function SkillBoard({ id, heading, groups }) {
  const walls = groups.filter((g) => g.display === 'chips' && g.items?.length)
  const others = groups.filter((g) => g.display !== 'chips' && g.items?.length)
  return (
    <div className="kit">
      {heading && (
        <h2 id={`${id}-h`} className="section-title">
          {heading}
        </h2>
      )}

      {walls.map((group, i) => (
        <div key={i} className="skill-group">
          {/* the section heading already names a single group */}
          {walls.length > 1 && <h3>{group.label}</h3>}
          <SkillStage group={group} />
        </div>
      ))}

      {others.length > 0 && (
        <div className="kit-foot">
          {others.map((group, i) => (
            <KitGroup key={i} group={group} />
          ))}
        </div>
      )}
    </div>
  )
}

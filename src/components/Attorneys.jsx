import { useRef, useState } from 'react'
import { ATTORNEYS } from '../data/attorneys'

const LinkedInIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M5.2 8.6h3.1V19H5.2zM6.75 3.8a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM10.3 8.6h3v1.4h.04c.42-.8 1.44-1.64 2.97-1.64 3.17 0 3.76 2.09 3.76 4.8V19h-3.1v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.95 1.32-1.95 2.69V19h-3.1z" />
  </svg>
)
const MailIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v.3l-9 5.6-9-5.6zM3 8.9l8.47 5.27a1 1 0 0 0 1.06 0L21 8.9v8.6a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
  </svg>
)
const PhoneIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M6.6 2.9c.5-.4 1.2-.4 1.6.1l2.2 2.6c.4.5.4 1.2 0 1.7L9.1 8.7a.9.9 0 0 0-.1 1 12.4 12.4 0 0 0 5.3 5.3.9.9 0 0 0 1-.1l1.4-1.3c.5-.4 1.2-.4 1.7 0l2.6 2.2c.5.4.5 1.1.1 1.6l-1.5 1.8c-.6.7-1.6 1-2.5.8C9.9 18.6 5.4 14.1 4 6.9c-.2-.9.1-1.9.8-2.5z" />
  </svg>
)

function Contacts({ a, focusable = true }) {
  const items = [
    { href: a.linkedin, label: `${a.name} on LinkedIn`, Icon: LinkedInIcon, external: true },
    { href: `mailto:${a.email}`, label: `Email ${a.name}`, Icon: MailIcon },
    { href: `tel:${a.phone}`, label: `Call ${a.name}`, Icon: PhoneIcon },
  ]
  return (
    <div className="flex items-center gap-2.5">
      {items.map(({ href, label, Icon, external }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          title={label}
          tabIndex={focusable ? undefined : -1}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="att-badge focus-ring grid size-10 place-items-center rounded-full"
        >
          <Icon className="size-[18px]" />
        </a>
      ))}
    </div>
  )
}

const Practice = ({ a }) => (
  <p className="text-xs font-medium tracking-[0.16em] text-gold uppercase">{a.practice.join(' · ')}</p>
)

const Bio = ({ a, className = '' }) => (
  <div className={`space-y-3 text-[clamp(14px,1.3cqw,16px)] leading-[1.6] text-muted ${className}`}>
    {a.bio.map((p) => (
      <p key={p.slice(0, 24)}>{p}</p>
    ))}
  </div>
)

/** Wide rows only: the featured attorney's profile, beside their portrait. */
function Panel({ a, active }) {
  return (
    <div className="att-panel" aria-hidden={!active}>
      <Practice a={a} />
      <Bio a={a} className="att-scroll mt-4 min-h-0 overflow-y-auto pr-3" />
      <span aria-hidden className="mt-5 block h-px w-12 shrink-0 bg-gold/70" />
      <p className="gold-text mt-1 -mb-2 -ml-[0.3em] shrink-0 self-start px-[0.3em] pt-[0.15em] pb-[0.3em] font-script text-[clamp(38px,4.2cqw,56px)] leading-[1.15] font-normal">{a.name}</p>
      <p className="mt-1.5 shrink-0 text-[13px] text-muted">Attorney · Bodhi Legal</p>
      <div className="mt-4 shrink-0">
        <Contacts a={a} focusable={active} />
      </div>
    </div>
  )
}

function Card({ a, active, onActivate, lastPointer }) {
  return (
    <li
      className={`att-item${active ? ' is-active' : ''}`}
      onPointerMove={(e) => {
        // only a real mouse movement features a card, not a card sliding under a still cursor
        if (e.pointerType !== 'mouse' || active) return
        const last = lastPointer.current
        if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 6) return
        lastPointer.current = { x: e.clientX, y: e.clientY }
        onActivate()
      }}
      onFocus={onActivate}
    >
      <article className="att-card" aria-labelledby={`att-${a.slug}`}>
        <div aria-hidden className="att-photo-box">
          <picture className="att-photo">
            <source srcSet={`${a.photo}.webp`} type="image/webp" />
            <img src={`${a.photo}.png`} alt="" loading="eager" decoding="async" />
          </picture>
          <span className="att-shade" />
        </div>

        {/* wide rows: click / Enter features this attorney (hover does it too) */}
        <button
          type="button"
          onClick={onActivate}
          aria-pressed={active}
          aria-label={`Show profile: ${a.name}`}
          className="att-hit"
        />

        <div className="att-text">
          <h3 id={`att-${a.slug}`} className="att-name font-script">
            {a.name}
          </h3>
          {/* narrow layout: the full profile sits under the name */}
          <div className="att-inline">
            <Practice a={a} />
            <span aria-hidden className="mt-4 block h-px w-12 bg-gold/70" />
            <Bio a={a} className="mt-4" />
            <div className="mt-5">
              <Contacts a={a} />
            </div>
          </div>
        </div>
      </article>
      <Panel a={a} active={active} />
    </li>
  )
}

/**
 * The attorneys row from the old site's "Our Attorneys" page, sized to the section page.
 * Three equal portraits; hovering or focusing one widens it and opens its profile beside it.
 * In a narrow page (phones) the cards stack, each with its profile underneath.
 */
export function Attorneys() {
  const [active, setActive] = useState(null)
  const lastPointer = useRef({ x: -1, y: -1 })

  return (
    <div className="att-scope">
      <ul
        className={`att-track${active !== null ? ' has-active' : ''}`}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setActive(null)
        }}
      >
        {ATTORNEYS.map((a, i) => (
          <Card key={a.slug} a={a} active={i === active} onActivate={() => setActive(i)} lastPointer={lastPointer} />
        ))}
      </ul>
    </div>
  )
}

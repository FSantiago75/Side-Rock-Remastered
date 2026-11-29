import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { EXPERIENCE_ROUTES } from '../../config/experiences'
import sideRockLogo from '../../assets/general/sideRockIntro.png'
import ozzbornLogo from '../../assets/ozzborn/branding/ozzbornIntro.png'
import styles from './ExperienceIntro.module.css'

const FADE_MS = 850
const HOLD_MS = 200
const ZOOM_MS = 850
const PAGE_FADE_MS = 750
const INTRO_MS = FADE_MS + HOLD_MS + ZOOM_MS + PAGE_FADE_MS
const brands = [
  { path: EXPERIENCE_ROUTES.sideRock, name: 'Side Rock', logo: sideRockLogo, opacity: 0.2 },
  { path: EXPERIENCE_ROUTES.ozzborn, name: 'Ozzborn', logo: ozzbornLogo, opacity: 0.25 },
]
type Brand = typeof brands[number]

function shouldOpen(brand?: Brand) {
  return Boolean(brand) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function Opening({ brand, children }: { brand?: Brand; children: ReactNode }) {
  const [opening, setOpening] = useState(() => shouldOpen(brand))
  const [decoded, setDecoded] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!opening || !decoded) return
    let secondFrame = 0
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setReady(true))
    })
    return () => {
      window.cancelAnimationFrame(firstFrame)
      window.cancelAnimationFrame(secondFrame)
    }
  }, [opening, decoded])

  useEffect(() => {
    if (!brand || !opening) return
    // Never leave navigation blocked if an image or animation fails to load.
    const timer = window.setTimeout(() => setOpening(false), ready ? INTRO_MS + 250 : 5000)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotionChange = () => { if (motion.matches) setOpening(false) }
    motion.addEventListener('change', onMotionChange)
    return () => {
      window.clearTimeout(timer)
      motion.removeEventListener('change', onMotionChange)
    }
  }, [brand, opening, ready])

  return (
    <>
      <div inert={opening || undefined}>{children}</div>
      {opening && brand && createPortal(
        <div className={styles.overlay} data-ready={ready} style={{
          '--intro-fade': `${FADE_MS}ms`,
          '--intro-opacity': brand.opacity,
          '--intro-zoom': `${ZOOM_MS}ms`,
          '--intro-zoom-delay': `${FADE_MS + HOLD_MS}ms`,
          '--intro-page-fade': `${PAGE_FADE_MS}ms`,
          '--intro-page-delay': `${FADE_MS + HOLD_MS + ZOOM_MS}ms`,
        } as CSSProperties}
          onAnimationEnd={(event) => { if (event.target === event.currentTarget) setOpening(false) }}
          role="dialog" aria-modal="true" aria-label={`Abertura ${brand.name}`}>
          <img className={styles.logo} src={brand.logo} alt="" onLoad={(event) => {
            void event.currentTarget.decode().then(() => setDecoded(true)).catch(() => setOpening(false))
          }} onError={() => setOpening(false)} />
          <button className={styles.skip} type="button" autoFocus onClick={() => setOpening(false)}>
            Pular abertura
          </button>
        </div>, document.body,
      )}
    </>
  )
}

export function ExperienceIntro({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const brand = brands.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`))
  const entry = pathname === EXPERIENCE_ROUTES.catalog ? 'catalog' : brand?.path ?? 'other'
  return <Opening key={entry} brand={brand}>{children}</Opening>
}

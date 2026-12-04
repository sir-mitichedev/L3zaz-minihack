import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

interface Props {
  headline: [string, string]
  sub: [string, string]
  children: ReactNode
}

/** Split screen shared by login and sign up: gradient hero on the left, form on the right. */
export function AuthLayout({ headline, sub, children }: Props) {
  return (
    <div className="auth">
      <aside className="hero" aria-hidden="false">
        <Logo light />
        <div className="hero__body">
          <h2>{headline[0]}<br />{headline[1]}</h2>
          <p>{sub[0]}<br />{sub[1]}</p>
          <ul className="chips">
            <li>Hackathon</li><li>Miniathon</li><li>Buildathon</li>
          </ul>
        </div>
        <span className="pill pill--1" aria-hidden="true" />
        <span className="pill pill--2" aria-hidden="true" />
        <span className="pill pill--3" aria-hidden="true" />
        <span className="orb orb--1" aria-hidden="true" />
        <span className="orb orb--2" aria-hidden="true" />
      </aside>
      <main className="auth__main">
        <ThemeToggle />
        <div className="auth__mobile-logo"><Logo /></div>
        <div className="auth__form">{children}</div>
      </main>
    </div>
  )
}

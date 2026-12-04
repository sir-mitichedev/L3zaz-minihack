import { NavLink } from 'react-router-dom'

/** Switch between the two entry screens. */
export function AuthTabs() {
  return (
    <nav className="tabs" aria-label="Log in or sign up">
      <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : '')}>Log in</NavLink>
      <NavLink to="/signup" className={({ isActive }) => (isActive ? 'active' : '')}>Sign up</NavLink>
    </nav>
  )
}

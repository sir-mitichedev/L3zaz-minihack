import { Component, type ReactNode } from 'react'

/** If something crashes while rendering, show a message instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 520, margin: '15vh auto', padding: '0 24px', lineHeight: 1.6 }}>
        <h1>Something broke</h1>
        <p>Try clearing the site data, then reload.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: '#f1f1f8', color: '#14142b', padding: 12, borderRadius: 8 }}>{String(this.state.error.message)}</pre>
        <button onClick={() => { localStorage.clear(); location.hash = '#/login'; location.reload() }}>Reset and reload</button>
      </div>
    )
  }
}

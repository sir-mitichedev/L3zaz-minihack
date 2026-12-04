interface Props {
  kind: 'error' | 'warn'
  title: string
  detail: string
  action?: { label: string; onClick: () => void }
}

export function Banner({ kind, title, detail, action }: Props) {
  return (
    <div className={`banner banner--${kind}`} role="alert">
      <span className="banner__icon" aria-hidden="true">!</span>
      <div className="banner__text">
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
      {action && (
        <button type="button" className="link-btn" onClick={action.onClick}>{action.label}</button>
      )}
    </div>
  )
}

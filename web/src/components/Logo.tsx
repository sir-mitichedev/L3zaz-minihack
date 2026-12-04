export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`logo ${light ? 'logo--light' : ''}`}>
      <span className="logo__mark" aria-hidden="true"><i /><i /></span>
      <span className="logo__name">HackMate</span>
    </div>
  )
}

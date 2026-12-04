import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="home__main">
      <h1>Page not found</h1>
      <p className="lead">That page doesn’t exist. <Link className="link" to="/login">Go to login</Link></p>
    </div>
  )
}

import {Link} from 'react-router-dom'

const NotFound = () => (
  <div className="not-found-page">
    <h1>404</h1>
    <h2>Page not found</h2>
    <Link to="/">Back to Dashboard</Link>
  </div>
)

export default NotFound

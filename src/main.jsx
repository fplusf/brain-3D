import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

// WebGL can fail for reasons outside our control — lost context, blocked
// hardware acceleration, an unsupported driver. A blank page reads as "broken
// app"; this at least tells the user what happened.
class Boundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="fatal">
        <h1>Neuroflow could not start</h1>
        <p>
          This usually means WebGL is unavailable — hardware acceleration may be
          switched off, or the browser is blocking it.
        </p>
        <button className="ctrl ctrl--primary" onClick={() => window.location.reload()}>
          Reload
        </button>
        <pre>{String(this.state.error?.message ?? this.state.error)}</pre>
      </div>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Boundary>
      <App />
    </Boundary>
  </StrictMode>,
)

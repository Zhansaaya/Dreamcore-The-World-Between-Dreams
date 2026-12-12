import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// StrictMode is intentionally not used: it double-invokes effects,
// which would double-register colliders and audio in development.
ReactDOM.createRoot(document.getElementById('root')!).render(<App />)

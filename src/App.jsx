import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PredictionDashboard from './PredictionDashboard';
import './index.css';

// A clean, minimalistic Home Page
function Home() {
  return (
    <div className="liquid-container home-page">
      <div className="glass-panel hero-section">
        <div className="hero-content">
          <h1>
            Welcome
            <p>Anticipate. Allocate. Act.</p>
          </h1>
          <p>
           "Anticipate the threat. Map the risk. Command the outcome."
          </p>
          <Link to="/predict" className="liquid-btn">Launch Dashboard</Link>
        </div>
      </div>
    </div>
  );
}

// The Router Wrapper
function App() {
  return (
    <Router>
      <nav className="liquid-nav glass-panel">
        <div className="nav-brand">Crime Prediction Platform</div>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/predict">Dashboard</Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/predict" element={<PredictionDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
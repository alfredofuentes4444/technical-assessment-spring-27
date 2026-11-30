import './App.css'
import TransitMap from './TransitMap.jsx'

function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>Where's My T?</h1>
        <p>Live trains, stations, and arrivals across Boston.</p>
      </header>

      <main className="content">
        <TransitMap />
      </main>
    </div>
  )
}

export default App
import { useEffect } from 'react'
import Scene from './scene/Scene'
import Nav from './ui/Nav'
import Learn from './ui/Learn'
import Companion from './ui/Companion'
import NotesPage from './ui/Notes'
import { JourneyPicker, DetailPanel, Timeline } from './ui/Panels'
import { JOURNEYS } from './data/atlas'
import { useStore } from './store'
import './styles.css'

function Explore({ journey, stepIndex }) {
  return (
    <div className="explore">
      <div className="stage">
        <Scene journey={journey} stepIndex={stepIndex} />
      </div>
      <JourneyPicker />
      <DetailPanel journey={journey} />
      <Timeline journey={journey} />
    </div>
  )
}

export default function App() {
  const module = useStore((s) => s.module)
  const journeyId = useStore((s) => s.journeyId)
  const stepIndex = useStore((s) => s.stepIndex)
  const togglePlay = useStore((s) => s.togglePlay)
  const journey = JOURNEYS.find((j) => j.id === journeyId)

  useEffect(() => {
    if (module !== 'explore') return
    const onKey = (e) => {
      // Space is a legitimate character while note-taking, so only claim it
      // when the user is not typing.
      const tag = document.activeElement?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay, module])

  return (
    <div className="shell" style={{ '--journey-tint': journey.tint }}>
      <Nav />
      <main className="shell__main">
        {module === 'explore' && <Explore journey={journey} stepIndex={stepIndex} />}
        {module === 'learn' && <Learn />}
        {module === 'companion' && <Companion />}
        {module === 'notes' && <NotesPage />}
      </main>
    </div>
  )
}

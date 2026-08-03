import { useEffect } from 'react'
import Scene from './scene/Scene'
import { LabelLayer } from './scene/Labels'
import { labelItems } from './scene/Nodes'
import { SYNAPSE_LABELS } from './scene/Synapse'
import { JourneyPicker, DetailPanel, Timeline } from './ui/Panels'
import NotesSheet from './ui/NotesSheet'
import { JOURNEYS } from './data/atlas'
import { useStore } from './store'
import './styles.css'

export default function App() {
  const journeyId = useStore((s) => s.journeyId)
  const stepIndex = useStore((s) => s.stepIndex)
  const selectedNode = useStore((s) => s.selectedNode)
  const hoveredNode = useStore((s) => s.hoveredNode)
  const scale = useStore((s) => s.scale)
  const togglePlay = useStore((s) => s.togglePlay)

  const journey = JOURNEYS.find((j) => j.id === journeyId)
  const step = journey.steps[stepIndex]

  const labels =
    scale === 'synapse' ? SYNAPSE_LABELS : labelItems(step, selectedNode, hoveredNode)

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      }
      if (e.key === 'z' || e.key === 'Z') useStore.getState().toggleScale()
      if (e.key === 'Escape') useStore.getState().setNotesOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay])

  return (
    <div className="app" style={{ '--journey-tint': journey.tint }}>
      <div className="stage">
        <Scene journey={journey} stepIndex={stepIndex} labels={labels} />
      </div>
      <LabelLayer items={labels} />

      <JourneyPicker />
      <DetailPanel journey={journey} />
      <Timeline journey={journey} />
      <NotesSheet />
    </div>
  )
}

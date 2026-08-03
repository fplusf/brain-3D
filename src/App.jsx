import { useEffect } from 'react'
import Scene from './scene/Scene'
import { LabelLayer } from './scene/Labels'
import { labelItems } from './scene/Nodes'
import { SYNAPSE_LABELS } from './scene/Synapse'
import { STREAM_LABEL_ID } from './scene/Pathways'
import { MOLECULES } from './data/atlas'
import { MOLECULE_GLYPH } from './scene/glyphs'
import { useResolved } from './engine/useResolved'
import { Library, DetailPanel, Timeline } from './ui/Panels'
import NotesSheet from './ui/NotesSheet'
import StateEntryScreen from './ui/StateEntryScreen'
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

  const resolved = useResolved()

  // A chip that rides the head of the travelling signal, naming what is moving.
  // The position is written every frame by Pathways; this only declares it.
  const moleculeId = resolved.step.molecule
  const molecule = MOLECULES[moleculeId]
  const streamLabel = {
    id: STREAM_LABEL_ID,
    text: molecule?.name ?? 'Signal',
    icon: MOLECULE_GLYPH[moleculeId] ?? 'cluster',
    tint: molecule?.color,
    kind: 'stream',
    active: true,
    live: true,
  }

  const labels =
    scale === 'synapse'
      ? SYNAPSE_LABELS
      : [...labelItems(step, selectedNode, hoveredNode), streamLabel]

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      }
      if (e.key === 'z' || e.key === 'Z') useStore.getState().toggleScale()
      if (e.key === 'c' || e.key === 'C') useStore.getState().recenter()
      if (e.key === 'Escape') {
        useStore.getState().setNotesOpen(false)
        useStore.getState().skipEntry()
      }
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

      <Library />
      <DetailPanel journey={journey} />
      <Timeline journey={journey} />
      <NotesSheet />
      <StateEntryScreen />
    </div>
  )
}

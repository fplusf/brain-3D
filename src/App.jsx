import { useEffect } from 'react'
import Scene from './scene/Scene'
import { LabelLayer } from './scene/Labels'
import { labelItems } from './scene/labelItems'
import { SYNAPSE_LABELS } from './scene/synapseLabels'
import { STREAM_LABEL_ID } from './scene/Pathways'
import { MOLECULES } from './data/atlas'
import { MOLECULE_GLYPH } from './scene/glyphs'
import { useResolved } from './engine/useResolved'
import { Library, DetailPanel, Timeline } from './ui/Panels'
import NotesSheet from './ui/NotesSheet'
import Toast from './ui/Toast'
import { Icon } from './ui/icons'
import { JOURNEYS } from './data/atlas'
import { useStore, MOBILE_QUERY } from './store'
import './styles.css'

export default function App() {
  const journeyId = useStore((s) => s.journeyId)
  const stepIndex = useStore((s) => s.stepIndex)
  const selectedNode = useStore((s) => s.selectedNode)
  const hoveredNode = useStore((s) => s.hoveredNode)
  const scale = useStore((s) => s.scale)
  const togglePlay = useStore((s) => s.togglePlay)
  const leftOpen = useStore((s) => s.leftOpen)
  const rightOpen = useStore((s) => s.rightOpen)
  const fullscreen = useStore((s) => s.fullscreen)
  const toggleLeftPanel = useStore((s) => s.toggleLeftPanel)
  const toggleRightPanel = useStore((s) => s.toggleRightPanel)
  const toggleFullscreen = useStore((s) => s.toggleFullscreen)
  const mobile = useStore((s) => s.mobile)
  const setMobile = useStore((s) => s.setMobile)
  const closeSheets = useStore((s) => s.closeSheets)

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
      // There is no hover on a touch screen, so the one-line description that
      // rides the hovered label there has to ride the tapped one here instead.
      : [...labelItems(step, selectedNode, hoveredNode, mobile), streamLabel]

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [setMobile])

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
      if (e.key === 'f' || e.key === 'F') useStore.getState().toggleFullscreen()
      if (e.key === 'Escape') {
        if (useStore.getState().fullscreen) useStore.getState().setFullscreen(false)
        useStore.getState().setNotesOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay])

  return (
    <div
      className={`app ${fullscreen ? 'is-fullscreen' : ''} ${mobile ? 'is-mobile' : ''}`}
      style={{ '--journey-tint': journey.tint }}
    >
      <div className="stage">
        <Scene journey={journey} stepIndex={stepIndex} labels={labels} />
      </div>
      <LabelLayer items={labels} />

      {/* A sheet covers most of a phone screen, so tapping the brain behind it
          has to be a way out of it — the same gesture the notes sheet already
          teaches. On desktop the panels are columns and there is nothing to dismiss. */}
      {!fullscreen && mobile && (leftOpen || rightOpen) && (
        <div className="panel-scrim" onClick={closeSheets} aria-hidden="true" />
      )}

      {!fullscreen && leftOpen && <Library />}
      {!fullscreen && rightOpen && <DetailPanel journey={journey} />}
      {!fullscreen && <Timeline journey={journey} />}

      {!fullscreen && !leftOpen && (
        <button className="panel-reopen panel-reopen--left" onClick={toggleLeftPanel} aria-label="Open the library" title="Open panel">
          <Icon name={mobile ? 'layers' : 'chevronRight'} size={15} />
          <span className="panel-reopen__label">Library</span>
        </button>
      )}
      {!fullscreen && !rightOpen && (
        <button className="panel-reopen panel-reopen--right" onClick={toggleRightPanel} aria-label="Open the detail panel" title="Open panel">
          <Icon name={mobile ? 'info' : 'chevronLeft'} size={15} />
          <span className="panel-reopen__label">Details</span>
        </button>
      )}
      {fullscreen && (
        <button className="fullscreen-exit" onClick={toggleFullscreen} title="Exit fullscreen (Esc)">
          <Icon name="compress" size={14} />
          Exit fullscreen
        </button>
      )}

      <NotesSheet />
      {!fullscreen && <Toast />}
    </div>
  )
}

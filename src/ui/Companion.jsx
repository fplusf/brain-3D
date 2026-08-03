import { EPISODES, SHOW, findEpisode } from '../data/podcast'
import { JOURNEYS } from '../data/atlas'
import { findLesson } from '../data/curriculum'
import { useStore } from '../store'
import { useNotes } from '../notes'
import { NoteComposer, NoteList } from './Notes'

function Disclaimer() {
  return (
    <p className="disclaimer">
      <strong>Unofficial companion.</strong> {SHOW.disclaimer.replace('Unofficial and unaffiliated. ', '')}
    </p>
  )
}

function EpisodeView({ episode, onBack }) {
  const exploreJourney = useStore((s) => s.exploreJourney)
  const openLesson = useStore((s) => s.openLesson)
  const notes = useNotes((s) => s.notes)
  const mine = notes.filter((n) => n.context?.kind === 'episode' && n.context?.id === episode.id)

  return (
    <article className="episode" style={{ '--tint': episode.accent }}>
      <button className="back" onClick={onBack}>← All episodes</button>

      <span className="episode__show">{SHOW.show ?? SHOW.name} · {SHOW.host}</span>
      <h1>{episode.title}</h1>
      <div className="episode__topics">
        {episode.topics.map((t) => <span className="chip" key={t} style={{ '--tint': episode.accent }}>{t}</span>)}
      </div>

      <p className="episode__why">{episode.why}</p>

      <a className="ctrl ctrl--primary ctrl--link" href={episode.url} target="_blank" rel="noreferrer noopener">
        Listen on hubermanlab.com ↗
      </a>

      <Disclaimer />

      <section className="episode__block">
        <h3>What to look at here while you listen</h3>
        <ul className="watchfor">
          {episode.watchFor.map((w, i) => <li key={i}>{w}</li>)}
        </ul>
      </section>

      <section className="episode__block">
        <h3>Pathways to run</h3>
        <div className="episode__links">
          {episode.journeys.map((id) => {
            const journey = JOURNEYS.find((j) => j.id === id)
            if (!journey) return null
            return (
              <button
                key={id}
                className="launch"
                style={{ '--tint': journey.tint }}
                onClick={() => exploreJourney(id)}
              >
                <span className="launch__kind">Watch the pathway</span>
                <span className="launch__title">{journey.title}</span>
                <span className="launch__caption">{journey.tagline}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="episode__block">
        <h3>Lessons that cover the same ground</h3>
        <div className="episode__links">
          {episode.lessons.map((id) => {
            const lesson = findLesson(id)
            if (!lesson) return null
            return (
              <button key={id} className="launch launch--structure" onClick={() => openLesson(id)}>
                <span className="launch__kind">Read the lesson</span>
                <span className="launch__title">{lesson.title}</span>
                <span className="launch__caption">{lesson.summary}</span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="lesson__notes">
        <h3>Your notes on this episode</h3>
        <NoteComposer context={{ kind: 'episode', id: episode.id }} placeholder="What did you want to look up afterwards?" />
        <NoteList notes={mine} empty="No notes yet on this episode." />
      </div>
    </article>
  )
}

export default function Companion() {
  const episodeId = useStore((s) => s.episodeId)
  const openEpisode = useStore((s) => s.openEpisode)
  const closeEpisode = useStore((s) => s.closeEpisode)
  const episode = episodeId ? findEpisode(episodeId) : null

  if (episode) {
    return <div className="page page--reading"><EpisodeView episode={episode} onBack={closeEpisode} /></div>
  }

  return (
    <div className="page">
      <header className="page__head">
        <h1>Podcast companion</h1>
        <p>
          Listening to an episode about sleep, dopamine or stress? Pick it here and Neuroflow
          shows you the circuit it describes, so the ideas have somewhere to land.
        </p>
      </header>

      <Disclaimer />

      <div className="episode-grid">
        {EPISODES.map((ep) => (
          <button
            key={ep.id}
            className="episode-card"
            style={{ '--tint': ep.accent }}
            onClick={() => openEpisode(ep.id)}
          >
            <span className="episode-card__show">
              {SHOW.name}{ep.kind === 'collection' ? ' · collection' : ''}
            </span>
            <span className="episode-card__title">{ep.title}</span>
            <span className="episode-card__why">{ep.why}</span>
            <span className="episode-card__topics">{ep.topics.join(' · ')}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

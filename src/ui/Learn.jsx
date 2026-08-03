import { useState } from 'react'
import { COURSES, findLesson } from '../data/curriculum'
import { JOURNEYS, NODES } from '../data/atlas'
import { findEpisode, SHOW } from '../data/podcast'
import { useStore } from '../store'
import { useNotes } from '../notes'
import { NoteComposer, NoteList } from './Notes'

function Quiz({ items }) {
  const [picked, setPicked] = useState({})

  return (
    <div className="quiz">
      <h3>Check yourself</h3>
      {items.map((item, qi) => {
        const choice = picked[qi]
        return (
          <div className="quiz__item" key={qi}>
            <p className="quiz__q">{item.q}</p>
            <div className="quiz__options">
              {item.options.map((opt, oi) => {
                const chosen = choice === oi
                const correct = oi === item.answer
                const state =
                  choice === undefined ? '' : chosen && correct ? 'is-right'
                    : chosen ? 'is-wrong' : correct ? 'is-answer' : ''
                return (
                  <button
                    key={oi}
                    className={`quiz__option ${state}`}
                    onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
            {choice !== undefined && <p className="quiz__why">{item.why}</p>}
          </div>
        )
      })}
    </div>
  )
}

function Section({ section }) {
  const exploreJourney = useStore((s) => s.exploreJourney)
  const exploreStructure = useStore((s) => s.exploreStructure)

  if (section.type === 'reality') {
    return <p className="lesson__reality">{section.body}</p>
  }

  if (section.type === 'text') {
    return (
      <section className="lesson__section">
        <h3>{section.title}</h3>
        <p>{section.body}</p>
      </section>
    )
  }

  if (section.type === 'journey') {
    const journey = JOURNEYS.find((j) => j.id === section.journeyId)
    if (!journey) return null
    return (
      <button
        className="launch"
        style={{ '--tint': journey.tint }}
        onClick={() => exploreJourney(journey.id)}
      >
        <span className="launch__kind">Watch the pathway</span>
        <span className="launch__title">{journey.title}</span>
        <span className="launch__caption">{section.caption}</span>
      </button>
    )
  }

  if (section.type === 'structure') {
    const node = NODES[section.nodeId]
    if (!node) return null
    return (
      <button className="launch launch--structure" onClick={() => exploreStructure(section.nodeId)}>
        <span className="launch__kind">Open the structure</span>
        <span className="launch__title">{node.name}</span>
        <span className="launch__caption">{section.caption}</span>
      </button>
    )
  }

  if (section.type === 'takeaway') {
    return (
      <div className="takeaway">
        <h3>What to remember</h3>
        <ul>
          {section.items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </div>
    )
  }

  return null
}

function LessonView({ lesson, onBack }) {
  const openEpisode = useStore((s) => s.openEpisode)
  const notes = useNotes((s) => s.notes)
  const mine = notes.filter((n) => n.context?.kind === 'lesson' && n.context?.id === lesson.id)
  const episodes = (lesson.episodes ?? []).map(findEpisode).filter(Boolean)

  return (
    <article className="lesson">
      <button className="back" onClick={onBack}>← All courses</button>
      <span className="lesson__course" style={{ color: lesson.accent }}>{lesson.courseTitle}</span>
      <h1>{lesson.title}</h1>
      <p className="lesson__summary">{lesson.summary}</p>
      <span className="lesson__meta">{lesson.minutes} min read</span>

      {lesson.sections.map((section, i) => <Section key={i} section={section} />)}

      {lesson.quiz?.length > 0 && <Quiz items={lesson.quiz} />}

      {episodes.length > 0 && (
        <div className="companion-hint">
          <h3>Listen alongside</h3>
          <p className="companion-hint__note">{SHOW.disclaimer}</p>
          {episodes.map((ep) => (
            <button key={ep.id} className="ep-chip" onClick={() => openEpisode(ep.id)}>
              {ep.title}
            </button>
          ))}
        </div>
      )}

      <div className="lesson__notes">
        <h3>Your notes on this lesson</h3>
        <NoteComposer context={{ kind: 'lesson', id: lesson.id }} placeholder="What clicked? What is still fuzzy?" />
        <NoteList notes={mine} empty="No notes yet on this lesson." />
      </div>
    </article>
  )
}

export default function Learn() {
  const lessonId = useStore((s) => s.lessonId)
  const openLesson = useStore((s) => s.openLesson)
  const closeLesson = useStore((s) => s.closeLesson)
  const lesson = lessonId ? findLesson(lessonId) : null

  if (lesson) return <div className="page page--reading"><LessonView lesson={lesson} onBack={closeLesson} /></div>

  return (
    <div className="page">
      <header className="page__head">
        <h1>Learn</h1>
        <p>Nine short lessons, in order. Each one ends in the 3D brain so you see the thing you just read about.</p>
      </header>

      {COURSES.map((course) => (
        <section className="course" key={course.id} style={{ '--tint': course.accent }}>
          <div className="course__head">
            <span className="course__level">{course.level}</span>
            <h2>{course.title}</h2>
            <p>{course.subtitle}</p>
          </div>
          <div className="course__lessons">
            {course.lessons.map((l, i) => (
              <button className="lesson-card" key={l.id} onClick={() => openLesson(l.id)}>
                <span className="lesson-card__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="lesson-card__title">{l.title}</span>
                <span className="lesson-card__summary">{l.summary}</span>
                <span className="lesson-card__meta">{l.minutes} min</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

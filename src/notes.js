import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { NODES, JOURNEYS } from './data/atlas'

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

// A note always remembers what it was taken against, so revision can jump
// straight back to the thing that prompted it.
export const useNotes = create(
  persist(
    (set, get) => ({
      notes: [],
      draftFor: null,

      openDraft: (context) => set({ draftFor: context }),
      closeDraft: () => set({ draftFor: null }),

      addNote: ({ body, context }) => {
        if (!body.trim()) return null
        const note = {
          id: uid(),
          body: body.trim(),
          context: context ?? null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        set((s) => ({ notes: [note, ...s.notes], draftFor: null }))
        return note.id
      },

      updateNote: (id, body) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, body, updatedAt: Date.now() } : n,
          ),
        })),

      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      notesFor: (kind, id) =>
        get().notes.filter((n) => n.context?.kind === kind && n.context?.id === id),
    }),
    { name: 'neuroflow-notes', version: 1 },
  ),
)

const GENERAL = { label: 'General note', kind: 'general' }

export function describeContext(context) {
  if (!context) return GENERAL
  const { kind, id } = context
  if (kind === 'structure' && NODES[id]) {
    return { label: NODES[id].name, kind: 'Structure' }
  }
  if (kind === 'journey') {
    const journey = JOURNEYS.find((j) => j.id === id)
    if (journey) return { label: journey.title, kind: 'Pathway' }
  }
  // Notes saved against something that no longer exists still belong to the
  // user, so they degrade to general rather than disappearing.
  return GENERAL
}

export function notesToMarkdown(notes) {
  const stamp = new Date().toISOString().slice(0, 10)
  const lines = [`# Neuroflow notes`, ``, `Exported ${stamp}`, ``]
  const groups = new Map()
  for (const note of notes) {
    const { kind, label } = describeContext(note.context)
    const key = `${kind} · ${label}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(note)
  }
  for (const [heading, items] of groups) {
    lines.push(`## ${heading}`, ``)
    for (const note of items) {
      lines.push(`- ${note.body.replace(/\n/g, '\n  ')}`)
    }
    lines.push(``)
  }
  return lines.join('\n')
}

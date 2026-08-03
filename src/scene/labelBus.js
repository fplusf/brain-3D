// Positions that change every frame — the head of a travelling signal — are
// written here by whatever animates them and read by the label projector.
//
// Its own module so Labels.jsx exports components only, and so the writer
// (Pathways) does not have to import the label layer to reach it.
const livePositions = new Map()

export function setLivePosition(id, vec) {
  livePositions.set(id, vec)
}

export function getLivePosition(id) {
  return livePositions.get(id)
}

// Label positions are authored in the local space of the group that draws the
// thing they name — the brain group carries a rotation, so projecting those
// coordinates as if they were world space lands every chip off to one side.
// Each scale group registers itself here and the projector transforms by it.
const spaces = new Map()

export function registerSpace(name, obj) {
  if (obj) spaces.set(name, obj)
  else spaces.delete(name)
}

export function getSpace(name) {
  return spaces.get(name)
}

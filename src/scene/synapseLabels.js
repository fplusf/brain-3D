// Membrane heights, shared with the synapse scene.
export const PRE_Y = 0.45
export const POST_Y = -0.35

// Positions are local to the synapse group, so the projector is told to read
// them in that space rather than the brain's.
export const SYNAPSE_LABELS = [
  { id: 'syn-terminal', text: 'Axon terminal', position: [0, 2.5, 0], space: 'synapse' },
  { id: 'syn-channel', text: 'Voltage-gated Ca²⁺ channel', position: [-1.45, PRE_Y + 0.3, 0.5], active: true, space: 'synapse' },
  { id: 'syn-vesicle', text: 'Vesicles', position: [0.75, 1.5, 0.5], space: 'synapse' },
  { id: 'syn-cleft', text: 'Synaptic cleft', position: [0, 0.05, 0.85], space: 'synapse' },
  { id: 'syn-receptor', text: 'Receptors', position: [0.35, POST_Y - 0.42, 0.6], space: 'synapse' },
  { id: 'syn-transporter', text: 'Reuptake transporter', position: [1.95, PRE_Y + 0.28, 0.5], space: 'synapse' },
]

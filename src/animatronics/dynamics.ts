export type Axis = { position:number; velocity:number };

// Semi-implicit Euler with bounded substeps. Positions can be angles or linear displacements.
export function step(axis:Axis, target:number, elapsed:number, frequency:number, damping:number) {
  const omega = 2 * Math.PI * frequency;
  const count = Math.ceil(elapsed * 240);
  if (!count) return;
  const dt = elapsed / count;
  for (let i=0; i<count; i++) {
    axis.velocity += ((target-axis.position)*omega*omega - 2*damping*omega*axis.velocity)*dt;
    axis.position += axis.velocity*dt;
  }
}

// Release order for daily cases. Server-safe (no 3D imports): the scheduler
// posts these in order, one per day; the client loads the matching bundle.
export const CATALOG = [
  {id: 'case-001', number: 1, title: 'The Comeback Cake', headline: 'CEO REHIRED… AND STAFF BAKE HIM A “GOOD RIDDANCE” CAKE'},
  {id: 'case-002', number: 2, title: 'Round Seven', headline: 'REAL-LIFE GTA 6 SINK SCENE: LANDLORD FINDS A FINGER. TENANT TAKES IT BACK, CALLS IT “ROUND SEVEN.”'},
];
export const DEFAULT_CASE = 'case-001';
export const caseMeta = id => CATALOG.find(c => c.id === id) || null;
export const pad3 = n => String(n).padStart(3, '0');

// Release order for daily cases. Server-safe (no 3D imports): the scheduler
// posts these in order, one per day; the client loads the matching bundle.
export const CATALOG = [
  {id: 'case-001', number: 1, title: 'The Comeback Cake', headline: 'CEO FIRED FOR PREFERRING “CHINESE” MODELS, NOW REHIRED… BUT STAFF HAD BAKED HIM A “GOOD RIDDANCE” CAKE'},
  {id: 'case-002', number: 2, title: 'Round Seven', headline: 'THAT OPEN-WORLD GAME’S SINK SCENE, IN REAL LIFE: LANDLORD FINDS A FINGER. TENANT TAKES IT BACK, CALLS IT “ROUND SEVEN.”'},
  {id: 'case-003', number: 3, title: 'While You Were Out Partying', headline: 'WHILE THE TOWN PARTIED, HUSSS HUSSS HUSSS ITS DONATIONS DISAPPEARED.'},
  {id: 'case-009', number: 4, title: 'The Last Safe', headline: 'AI CRACKED THE ENCRYPTION. SOMEONE EMPTIED THE VAULT.'}, // folder case-009; the shelved Case 4 keeps case-004
  {id: 'case-005', number: 5, title: 'The Gift Nobody Sent', headline: 'SANTA JUST DELIVERED A STOLEN CHRISTMAS GIFT. THE RECIPIENT RECOGNIZED IT. IT WAS HERS.'},
  {id: 'case-006', number: 6, title: 'The Second Gloom', headline: 'A MASKED “SURPRISE GUEST” WALKED OUT WITH THE SCREENING ARCHIVE. FANS ARE STILL ARGUING WHOSE EYES THEY WERE.'},
  {id: 'case-007', number: 7, title: 'The Man Who Came Back', headline: 'JAXON CAME HOME LAST NIGHT. THIS MORNING, LUCINDA FOUND HIS BODY.'},
  {id: 'case-008', number: 8, title: 'My Audio Twin Has My Alibi', headline: 'HER MUSIC APP FOUND HER AUDIO TWIN. SOMEONE ELSE FOUND HER AT THE CRIME SCENE.'},
];
// Shelved cases (kept in shelved/, not shipped or posted). See shelved/case-004/RESTORE.md.
export const SHELVED = [
  {id: 'case-004', number: 4, title: 'Cast as Everyone', headline: 'ROBERT PLAYS EVERYONE: A SPY. A CRIME-FIGHTING BAT. AND NOW, A THIEF?'},
];
export const DEFAULT_CASE = 'case-001';
export const caseMeta = id => CATALOG.find(c => c.id === id) || null;
export const pad3 = n => String(n).padStart(3, '0');

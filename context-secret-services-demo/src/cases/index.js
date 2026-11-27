// Lazy loaders for each case bundle (keeps every case's 3D scene out of the others' download).
const loaders = {
  'case-001': () => import('./case-001/index.js'),
  'case-002': () => import('./case-002/index.js'),
};
export async function loadCase(id) {
  const load = loaders[id] || loaders['case-001'];
  return (await load()).default;
}
export const knownCase = id => Object.hasOwn(loaders, id);

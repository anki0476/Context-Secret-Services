// Generic case logic: does the evidence support an explanation?
import story001 from './cases/case-001/story.js';

export function caseLogic(story) {
  const canReconstruct = found => story.requiredClues.every(id => found.has(id));
  function evaluateTheory(id, found) {
    if (!canReconstruct(found)) return {correct: false, message: story.missingMessage};
    const theory = story.theories.find(t => t.id === id);
    return {correct: id === story.correctTheory, message: theory?.feedback ?? 'Choose an explanation first.'};
  }
  return {canReconstruct, evaluateTheory};
}

// Case 001 bindings (kept for tests and tools).
export const {clues, theories} = story001;
export const caseRiddle = story001.riddle;
export const {canReconstruct, evaluateTheory} = caseLogic(story001);

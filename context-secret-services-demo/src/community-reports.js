export const reportMarker = (n = 1) => `CSS CASE ${String(n).padStart(3, '0')} — Investigation`;
export const REPORT_MARKER = reportMarker(1);
export function makeReport(caption, caseNumber = 1) {
  const text = caption.trim();
  if (!text || text.length > 180) throw new Error('Write a caption between 1 and 180 characters.');
  // Keep the spoiler wrapper intact, including when pasting Markdown.
  const plain = text.replace(/[<>|\r\n]/g, ' ');
  return `${reportMarker(caseNumber)}\n\n>!${plain}!<\n\nFictional case. Submitted for the community gallery.`;
}
export function galleryReport(comment, postId) {
  if (comment.postId !== postId || comment.parentId !== postId || comment.edited || comment.removed || comment.spam || !comment.authorName || comment.authorName === '[deleted]') return null;
  const body = comment.body || '';
  const marker = body.match(/^CSS CASE \d{3} — Investigation\n\n/);
  if (!marker) return null;
  const match = body.slice(marker[0].length).trim().match(/^>!([^<>|\r\n]{1,180})!</);
  if (!match || !/^t1_[a-z0-9]+$/.test(comment.id)) return null;
  return {id:comment.id, author:comment.authorName, caption:match[1], url:`https://www.reddit.com/comments/${postId.slice(3)}/comment/${comment.id.slice(3)}/`};
}

// Player case suggestions: a short pitch posted, as the player, into the community's "Case suggestions" thread.
// Plain text only (no links or Markdown tricks); the same function builds the in-game preview and the server's
// comment, so what the player approves is exactly what is posted.
export const SUGGESTION_MARKER = 'CSS CASE SUGGESTION';
export const SUGGESTION_LIMITS = {title: [3, 80], story: [40, 2000]};
const tidy = (s, lines) => String(s || '').replace(/\r/g, '').replace(lines ? /[ \t]+/g : /\s+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
export function makeSuggestion(title, story) {
  const t = tidy(title, false), s = tidy(story, true), [t0, t1] = SUGGESTION_LIMITS.title, [s0, s1] = SUGGESTION_LIMITS.story;
  if (t.length < t0 || t.length > t1) throw new Error(`Give your case a title of ${t0} to ${t1} characters.`);
  if (s.length < s0 || s.length > s1) throw new Error(`Write a storyline of ${s0} to ${s1} characters.`);
  if (/https?:\/\/|www\.|\]\(/i.test(t + ' ' + s)) throw new Error('Please leave out links.');
  // Escape Markdown so the pitch reads as written, and quote each line so it sits apart from the header.
  const esc = x => x.replace(/([\\`*_~^#>|[\]()!<])/g, '\\$1');
  const body = esc(s).split('\n').map(l => l ? '> ' + l : '>').join('\n');
  return `**${SUGGESTION_MARKER}: ${esc(t)}**\n\n${body}\n\n*Suggested in the game for a future case. Fictional ideas only: please change real people's names and leave out personal information.*`;
}

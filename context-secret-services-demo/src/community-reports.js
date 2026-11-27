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
  if (comment.postId !== postId || comment.parentId !== postId || !comment.approved || comment.edited || comment.removed || comment.spam || !comment.authorName || comment.authorName === '[deleted]') return null;
  const body = comment.body || '';
  const marker = body.match(/^CSS CASE \d{3} — Investigation\n\n/);
  if (!marker) return null;
  const match = body.slice(marker[0].length).trim().match(/^>!([^<>|\r\n]{1,180})!</);
  if (!match || !/^t1_[a-z0-9]+$/.test(comment.id)) return null;
  return {id:comment.id, author:comment.authorName, caption:match[1], url:`https://www.reddit.com/comments/${postId.slice(3)}/comment/${comment.id.slice(3)}/`};
}

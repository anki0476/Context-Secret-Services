// Privacy & data: what the game keeps and shows, how long, the "Leaderboards & flair" switch, and a button that
// deletes everything the game holds about the player. Opened from Settings (title screen) and the pause menu.
import {showSupport} from './support.js';
import {setPrefs} from './api.js';

let panel, hooks = {};
// hooks: {signedIn(): bool, prefs(): {ranked, noticed}, onPrefs(prefs), onErased()}
export function usePrivacyHooks(h) { hooks = h; }

const twoTap = (button, label, confirmLabel, action) => {
  let armed = null;
  button.textContent = label;
  button.onclick = async () => {
    if (!armed) { button.textContent = confirmLabel; armed = setTimeout(() => { armed = null; button.textContent = label; }, 5000); return; }
    clearTimeout(armed); armed = null; button.disabled = true;
    try { await action(); } finally { button.disabled = false; }
  };
};

export function showPrivacy() {
  if (!panel) {
    panel = document.createElement('dialog'); panel.className = 'menu-dialog privacy-dialog'; panel.setAttribute('aria-label', 'Privacy and data');
    panel.innerHTML = `<span class="eyebrow">FIELD PREFERENCES</span><h2 tabindex="-1" style="outline:none">Privacy &amp; data</h2>
      <p><b>What the game keeps:</b> your Reddit username and account ID, your result for each case (time, hints, lens uses, wrong theories, evidence filed), your daily streak, and your Detective points and titles. It’s stored in this game’s storage on Reddit and used only for streaks, leaderboards and Detective titles. It isn’t sold or shared.</p>
      <p><b>What others see:</b> while Leaderboards &amp; flair is on, your username appears on the case leaderboards and the Detective tables. A Detective of the Day, Week, Month or Year gets a user flair in r/ContextSecretServices.</p>
      <p><b>Posts:</b> captions and case suggestions are posted from your account only when you press Post. Delete them on Reddit like any comment.</p>
      <p><b>Device diagnostics:</b> loading steps, frame rates, errors and graphics limits, with no username or ID, go to the game’s server logs so crashes can be fixed.</p>
      <p><b>How long:</b> an unfinished case timer is dropped after 30 days. If you delete your Reddit account, everything above is removed automatically. You can also delete it yourself below.</p>
      <p class="privacy-status" role="status"></p>
      <button class="secondary" data-ranked></button>
      <button class="secondary" data-erase></button>
      <button class="secondary" data-contact>Questions? Message the moderators</button>
      <button class="primary" data-close>Done</button>`;
    document.body.append(panel);
    panel.querySelector('[data-close]').onclick = () => panel.close();
    panel.querySelector('[data-contact]').onclick = () => { panel.close(); showSupport(); };
  }
  const status = panel.querySelector('.privacy-status'), rankedBtn = panel.querySelector('[data-ranked]'), eraseBtn = panel.querySelector('[data-erase]');
  const signedIn = hooks.signedIn?.() !== false;
  rankedBtn.hidden = eraseBtn.hidden = !signedIn;
  status.textContent = signedIn ? '' : 'Sign in to Reddit to play ranked. Nothing is kept while you’re signed out.';
  const sync = () => {
    const on = hooks.prefs?.()?.ranked !== false;
    twoTap(rankedBtn, `Leaderboards & flair: ${on ? 'On' : 'Off'}`, on ? 'Tap again to leave the boards' : 'Tap again to rejoin', async () => {
      try {
        const r = await setPrefs({ranked: !on});
        if (r?.prefs) hooks.onPrefs?.(r.prefs);
        status.textContent = !on ? 'You’re back on the leaderboards. Solves from now on count.' : 'You’re off the leaderboards, Detective tables and flair. Your own results and streak stay.';
      } catch { status.textContent = 'That didn’t go through. Please try again.'; }
      sync();
    });
  };
  sync();
  twoTap(eraseBtn, 'Delete my game data', 'Tap again to delete everything', async () => {
    try {
      const r = await setPrefs({erase: true});
      if (r?.ok) { hooks.onErased?.(); status.textContent = 'Done. Everything the game kept about you has been deleted.'; }
      else status.textContent = 'That didn’t go through. Please try again.';
    } catch { status.textContent = 'That didn’t go through. Please try again.'; }
  });
  panel.showModal();
  panel.querySelector('h2').focus(); panel.scrollTop = 0; // start at the top, not scrolled to the first button
}

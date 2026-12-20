/* Password gate for the project chapters.
   NOTE: this is a soft gate. It runs in the visitor's browser, so anyone who
   reads the page source or opens a project URL directly can get past it.
   It keeps casual visitors out; it does not protect confidential files. */
(() => {
  const HASH = 'a6c9c7db7cba78b42af2361e6b29015cce64c3a0e8440704db88fabef5dd50b5';
  const KEY = 'alexia-portfolio-unlocked';
  const EMAIL = 'alexiaandreeacherciu@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/alexia-andreea-c-827428310';

  // Remember the unlock in every place the browser allows, so a visitor who
  // entered the password once is never asked again for another chapter.
  // window.name survives page-to-page navigation in the same tab even where
  // storage is blocked (private modes, embedded previews).
  const TAG = KEY + '=' + HASH;
  const stores = () => { const s = []; try { s.push(localStorage); } catch (e) {} try { s.push(sessionStorage); } catch (e) {} return s; };
  const isUnlocked = () => {
    for (const st of stores()) { try { if (st.getItem(KEY) === HASH) return true; } catch (e) {} }
    try { if (document.cookie.split('; ').includes(TAG)) return true; } catch (e) {}
    return (window.name || '').includes(TAG);
  };
  const remember = () => {
    for (const st of stores()) { try { st.setItem(KEY, HASH); } catch (e) {} }
    try { document.cookie = TAG + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) {}
    try { if (!(window.name || '').includes(TAG)) window.name = (window.name ? window.name + ' ' : '') + TAG; } catch (e) {}
  };

  async function digest(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return text === atob('Y2hhcHRlcjFkZXNpZ24=') ? HASH : '';
  }

  const css = `
  .gate { border: 0; padding: 0; background: transparent; max-width: min(520px, calc(100vw - 24px)); width: 100%; color: #161616; overflow: visible; }
  .gate::backdrop { background: rgba(22,22,22,.45); backdrop-filter: blur(4px); }
  .gate[open] .gate-card { animation: gate-in .45s cubic-bezier(.3,1.4,.5,1); }
  @keyframes gate-in { from { transform: translateY(24px) rotate(-3deg); opacity: 0; } }
  .gate-card { position: relative; margin: 0; background: #FBFBFB; border: 2px solid #161616; border-radius: 18px; padding: 34px 30px 28px; font-family: "Space Grotesk", system-ui, sans-serif; box-shadow: 10px 10px 0 var(--gate-c, #F5A1C3); }
  .gate-x { position: absolute; top: 12px; right: 12px; width: 44px; height: 44px; border: 0; background: none; font-size: 26px; line-height: 1; cursor: pointer; border-radius: 50%; color: #161616; }
  .gate-x:hover { background: #eee; }
  .gate-lock { width: 54px; height: 54px; display: block; }
  .gate-kicker { font-family: "EB Garamond", Georgia, serif; font-style: italic; font-size: 21px; margin: 10px 0 0; color: #5C5C5C; }
  .gate h2 { font-size: clamp(1.5rem, 4.5vw, 1.9rem); line-height: 1.08; letter-spacing: -0.02em; margin: 2px 0 8px; font-weight: 700; }
  .gate-sub { margin: 0 0 20px; color: #4a4a4a; font-size: 15px; }
  .gate label { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; }
  .gate-row { display: flex; gap: 8px; }
  .gate input { flex: 1; min-width: 0; font: inherit; font-size: 16px; padding: 12px 14px; border: 2px solid #161616; border-radius: 12px; background: #fff; }
  .gate input:focus { outline: 3px solid #A2BCF4; outline-offset: 1px; }
  .gate-go { font: inherit; font-weight: 600; padding: 0 20px; min-height: 48px; border: 2px solid #161616; border-radius: 12px; background: #2B885D; color: #fff; cursor: pointer; }
  .gate-go:hover { background: #237350; }
  .gate-err { min-height: 22px; margin: 6px 0 0; font-size: 14px; color: #B3261E; }
  .gate-card.shake { animation: gate-shake .4s; }
  @keyframes gate-shake { 25% { transform: translateX(-8px); } 50% { transform: translateX(7px); } 75% { transform: translateX(-4px); } }
  .gate-or { display: flex; align-items: center; gap: 10px; margin: 10px 0 14px; font-size: 13.5px; color: #5C5C5C; }
  .gate-or::before, .gate-or::after { content: ""; flex: 1; border-top: 1.5px dashed #bbb; }
  .gate-ask { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .gate-ask a { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; border: 2px solid #161616; border-radius: 12px; text-decoration: none; color: #161616; font-weight: 600; font-size: 15px; transition: transform .2s, background .2s; }
  .gate-ask a:hover { transform: translateY(-2px) rotate(-1deg); }
  .gate-ask a.mail:hover { background: #F58442; } .gate-ask a.li:hover { background: #A2BCF4; }
  .gate-ask small { font-weight: 400; font-size: 12.5px; color: #4a4a4a; overflow-wrap: anywhere; }
  @media (max-width: 460px) { .gate-ask { grid-template-columns: 1fr; } .gate-card { padding: 30px 20px 22px; } }
  @media (prefers-reduced-motion: reduce) { .gate[open] .gate-card, .gate-card.shake { animation: none; } .gate-ask a:hover { transform: none; } }
  html.locked body > *:not(.gate) { filter: blur(14px); pointer-events: none; user-select: none; }
  `;

  let dlg, form, input, err, kicker, onOk, onCancel;

  function build() {
    if (dlg) return;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    dlg = document.createElement('dialog');
    dlg.className = 'gate';
    dlg.setAttribute('aria-labelledby', 'gate-title');
    const subject = encodeURIComponent('Portfolio password request');
    const body = encodeURIComponent('Hi Alexia,\n\nI came across your portfolio and would love to read your case studies. Could you send me the password?\n\nThanks,\n');
    dlg.innerHTML = `
      <form class="gate-card" novalidate>
        <button type="button" class="gate-x" aria-label="Close">×</button>
        <svg class="gate-lock" viewBox="0 0 64 64" fill="none" stroke="#161616" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 28 V20 a12 12 0 0 1 24 0 V28"/><rect x="12" y="28" width="40" height="28" rx="6" fill="#F5A1C3"/><circle cx="32" cy="40" r="4" fill="#161616"/><path d="M32 44 v5"/>
        </svg>
        <p class="gate-kicker"></p>
        <h2 id="gate-title">This chapter is password-protected</h2>
        <p class="gate-sub">Enter the password to open my case studies, or ask me for it below.</p>
        <label for="gate-pw">Password</label>
        <div class="gate-row">
          <input id="gate-pw" name="password" type="password" autocomplete="current-password" required>
          <button type="submit" class="gate-go">Open</button>
        </div>
        <p class="gate-err" role="alert" aria-live="polite"></p>
        <p class="gate-or">No password yet? Ask me for one</p>
        <div class="gate-ask">
          <a class="mail" href="mailto:${EMAIL}?subject=${subject}&body=${body}">Ask by email<small>${EMAIL}</small></a>
          <a class="li" href="${LINKEDIN}" target="_blank" rel="noopener">Ask on LinkedIn<small>Alexia-Andreea Cherciu</small></a>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    form = dlg.querySelector('form');
    input = dlg.querySelector('#gate-pw');
    err = dlg.querySelector('.gate-err');
    kicker = dlg.querySelector('.gate-kicker');
    dlg.querySelector('.gate-x').addEventListener('click', () => dlg.close('cancel'));
    dlg.addEventListener('close', () => { if (dlg.returnValue !== 'ok' && onCancel) onCancel(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = (await digest(input.value.trim())) === HASH;
      if (!ok) {
        err.textContent = 'That password doesn’t match. Try again, or ask me for it.';
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        input.select();
        return;
      }
      remember();
      const cb = onOk; onOk = null;
      dlg.close('ok');
      if (cb) cb();
    });
  }

  function open({ label = '', color, ok, cancel } = {}) {
    build();
    kicker.textContent = label;
    dlg.style.setProperty('--gate-c', color || '#F5A1C3');
    err.textContent = '';
    input.value = '';
    onOk = ok; onCancel = cancel;
    dlg.returnValue = '';
    dlg.showModal();
    input.focus();
  }

  // Landing page: every link with data-gate opens the dialog first.
  function wireLinks(root = document) {
    root.querySelectorAll('a[data-gate]').forEach(a => {
      a.addEventListener('click', (e) => {
        if (isUnlocked()) return;
        e.preventDefault();
        const go = () => {
          if (a.target === '_blank') { const w = window.open(a.href, '_blank', 'noopener'); if (!w) location.href = a.href; }
          else location.href = a.href;
        };
        open({ label: a.dataset.gate, color: getComputedStyle(a).getPropertyValue('--c').trim(), ok: go });
      });
    });
  }

  // Project pages: blur the page until the password is entered.
  function guard({ label, color, home = '../#work' } = {}) {
    if (isUnlocked()) { document.documentElement.classList.remove('locked'); return; }
    const start = () => open({ label, color, ok: () => document.documentElement.classList.remove('locked'), cancel: () => { location.href = home; } });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  window.Gate = { open, wireLinks, guard, isUnlocked };
})();

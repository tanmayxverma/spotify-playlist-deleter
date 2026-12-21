(() => {
  'use strict';
  const PREFIX = 'listrow-title-spotify:playlist:';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const found = new Map(); // id -> {name, info}
  const picked = new Set();
  let busy = false, stop = false, armed = false;

  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    *{box-sizing:border-box;font:14px/1.4 system-ui,sans-serif}
    #wrap{position:fixed;right:16px;bottom:104px;z-index:99999;color:#f4f2fa}
    section{width:340px;max-height:min(560px,70vh);display:flex;flex-direction:column;gap:10px;
      background:#231f33;border:1px solid #4a4368;border-radius:12px;padding:14px;margin-bottom:8px}
    [hidden]{display:none!important}
    h2{margin:0;font-size:18px;font-weight:700}
    button{cursor:pointer;background:#353050;color:inherit;border:0;border-radius:6px;padding:7px 12px}
    button:disabled{opacity:.45;cursor:default}
    button:focus-visible,input:focus-visible{outline:2px solid #ffd166;outline-offset:2px}
    #del{background:#c73350;font-weight:700}
    #open{display:block;margin-left:auto;background:#6c58c9}
    .bar{display:flex;gap:6px;flex-wrap:wrap}
    input[type=search]{width:100%;padding:7px;border-radius:6px;border:1px solid #4a4368;background:#17141f;color:inherit}
    ul{list-style:none;margin:0;padding:0;overflow:auto;flex:1;min-height:60px}
    li{display:flex;align-items:center;gap:8px;padding:5px 0}
    label{display:flex;gap:8px;flex:1;min-width:0}
    label span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    small{color:#b7b0d1}
    p{margin:0;color:#ffd166}
  </style>
  <div id="wrap">
    <section id="panel" hidden aria-label="Spotify Playlist Deleter">
      <h2>Spotify Playlist Deleter</h2>
      <div class="bar"><button id="scan">Scan library</button></div>
      <input id="q" type="search" placeholder="Filter by name or owner" aria-label="Filter playlists">
      <label><input id="all" type="checkbox"><span>Select all (ticked = delete)</span></label>
      <ul id="list"></ul>
      <p id="msg" role="status">Open Your Library, then scan.</p>
      <div class="bar"><button id="del" disabled>Delete selected</button><button id="stop" hidden>Stop</button></div>
    </section>
    <button id="open">Delete playlists</button>
  </div>`;
  host.popover = 'manual'; // top layer: above anything Spotify draws
  host.style.cssText = 'all:initial;display:block;position:fixed;inset:0;width:0;height:0;overflow:visible';
  function mount() {
    if (!host.isConnected) document.documentElement.append(host);
    if (!host.matches(':popover-open')) host.showPopover();
  }
  mount();
  const $ = id => root.getElementById(id);
  const say = t => { $('msg').textContent = t; };

  const titles = () => [...document.querySelectorAll(`[id^="${PREFIX}"]`)];
  const idOf = el => el.id.slice(PREFIX.length);
  const rowOf = el => el.closest('[role="row"], [role="listitem"], li') || el.parentElement;

  function scroller() {
    for (let el = titles()[0]?.parentElement; el; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
    }
    return null;
  }

  // The library only renders visible rows, so walk it from top to bottom.
  async function walk(visit) {
    const box = scroller();
    if (box) { box.scrollTop = 0; await sleep(400); }
    for (let i = 0; i < 1000 && !stop; i++) {
      if (visit()) return true;
      if (!box || box.scrollTop + box.clientHeight >= box.scrollHeight - 5) break;
      box.scrollTop += box.clientHeight * 0.7;
      await sleep(350);
    }
    return false;
  }

  function shown() {
    const q = $('q').value.toLowerCase();
    return [...found].filter(([, p]) => `${p.name} ${p.info}`.toLowerCase().includes(q));
  }

  function render() {
    $('list').replaceChildren(...shown().map(([id, p]) => {
      const li = document.createElement('li');
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = picked.has(id);
      box.disabled = busy;
      box.onchange = () => { box.checked ? picked.add(id) : picked.delete(id); armed = false; update(); };
      const text = document.createElement('span');
      text.textContent = p.name + ' ';
      const info = document.createElement('small');
      info.textContent = p.info;
      text.append(info);
      label.append(box, text);
      li.append(label);
      return li;
    }));
    update();
  }

  function update() {
    $('del').disabled = busy || !picked.size;
    $('del').textContent = armed ? `Yes, delete ${picked.size}` : `Delete selected (${picked.size})`;
    for (const id of ['scan', 'all']) $(id).disabled = busy;
    const list = shown();
    const n = list.filter(([id]) => picked.has(id)).length;
    $('all').checked = n > 0 && n === list.length;
    $('all').indeterminate = n > 0 && n < list.length;
    $('stop').hidden = !busy;
  }

  async function scan() {
    busy = true; stop = false; armed = false; found.clear(); picked.clear(); render();
    say('Scanning…');
    await walk(() => {
      for (const t of titles()) {
        const lines = rowOf(t).innerText.split('\n').map(s => s.trim()).filter(Boolean);
        const name = t.innerText.trim();
        found.set(idOf(t), { name, info: lines.filter(l => l !== name).join(', ') });
      }
    });
    busy = false; render();
    say(found.size ? `Found ${found.size} playlists.` : 'No playlists found. Expand Your Library and scan again.');
  }

  async function waitFor(get, ms = 4000) {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(150)) {
      const value = get();
      if (value) return value;
    }
    return null;
  }

  const byText = (selector, re) => [...document.querySelectorAll(selector)].find(el => re.test(el.innerText.trim()));

  async function remove(id) {
    let title;
    if (!await walk(() => (title = document.getElementById(PREFIX + id)))) throw new Error('row not found');
    title.scrollIntoView({ block: 'center' });
    await sleep(300);
    const r = title.getBoundingClientRect();
    title.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.left + 5, clientY: r.top + 5 }));
    const item = await waitFor(() => byText('[role="menuitem"], [role="menu"] button', /^(delete|remove from your library)(?![a-z])/i));
    if (!item) throw new Error('no Delete option in the menu');
    if (stop) return false;
    item.click();
    const confirm = await waitFor(() => byText('[role="dialog"] button, [aria-modal="true"] button', /^(delete|remove)$/i), 2000);
    confirm?.click();
    if (!await waitFor(() => !document.getElementById(PREFIX + id))) throw new Error('Spotify did not remove it');
    return true;
  }

  async function run() {
    if (!armed) { armed = true; update(); say('Click again to confirm. Owned playlists are deleted, followed ones removed.'); return; }
    busy = true; stop = false; armed = false; render();
    const queue = [...picked];
    let done = 0, error = '';
    for (const id of queue) {
      if (stop) break;
      const { name } = found.get(id);
      say(`Deleting ${done + 1} of ${queue.length}: ${name}`);
      try {
        if (!await remove(id)) break;
        done++; picked.delete(id); found.delete(id);
      } catch (e) {
        error = `Stopped at "${name}": ${e.message}.`;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        break;
      }
      await sleep(900);
    }
    busy = false; render();
    say(`${error} Deleted or removed ${done} of ${queue.length}.`);
  }

  $('open').onclick = () => { $('panel').hidden = !$('panel').hidden; };
  $('scan').onclick = scan;
  $('all').onchange = () => {
    for (const [id] of shown()) $('all').checked ? picked.add(id) : picked.delete(id);
    armed = false; render();
  };
  $('q').oninput = render;
  $('del').onclick = run;
  $('stop').onclick = () => { stop = true; };
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (msg !== 'show') return reply(true);
    mount();
    $('panel').hidden = false;
    const box = $('panel').getBoundingClientRect();
    reply(box.width > 0 && box.height > 0);
  });
})();

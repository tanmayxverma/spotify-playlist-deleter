// Nothing happens until the person presses the button.
const msg = document.getElementById('msg');
const go = document.getElementById('go');

function offer(text, label, action) {
  msg.textContent = text;
  go.textContent = label;
  go.hidden = false;
  go.onclick = async () => {
    try {
      if (await action() === false) throw new Error('the panel has no visible size');
      window.close();
    } catch (e) {
      msg.textContent = `Could not do that: ${e.message}`;
    }
  };
}

(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.startsWith('https://open.spotify.com/')) {
    offer('This tab is not the Spotify web player.', 'Open Spotify in a new tab',
      () => chrome.tabs.create({ url: 'https://open.spotify.com/' }));
    return;
  }
  try {
    await chrome.tabs.sendMessage(tab.id, 'ping');
    offer('Ready. Expand Your Library, then scan.', 'Show the panel',
      () => chrome.tabs.sendMessage(tab.id, 'show'));
  } catch {
    offer('Refresh this tab once, then click the icon again. Playback may stop.', 'Refresh tab',
      () => chrome.tabs.reload(tab.id));
  }
})();

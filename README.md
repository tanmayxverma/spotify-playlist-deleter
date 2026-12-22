<div align="center">

<img src="icons/128.png" width="96" alt="">

# Spotify Playlist Deleter

**Bulk delete Spotify playlists in your browser. Tick, confirm, done.**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-6c58c9)
![No API key](https://img.shields.io/badge/API%20key-not%20needed-1db954)
![License: MIT](https://img.shields.io/badge/License-MIT-ffd166)

</div>

## Why this exists
I wanted to delete a pile of playlists without doing it one by one.

| What I tried | The problem |
| --- | --- |
| Spotify via MCP | No playlist deletion |
| Composio | Asked for my own Spotify client ID |
| Spotify Web API | Asked for Premium |

So I wrote a console script for myself, then turned it into this extension for everyone.

## What problem does it solve?
Spotify has no checkboxes for deleting playlists in bulk, so cleaning up means deleting them one by one. This extension lets you tick many and delete them in one go, in Chromium-based browsers such as Chrome, Edge, Brave, Opera and Vivaldi (tested on Brave).

### How to delete multiple playlists on Spotify at once?
Install this extension, open the Spotify web player, scan your library, tick the playlists and click **Delete selected** twice.

### Can I delete all my Spotify playlists without doing it one by one?
Yes. Use **Select all**, untick the ones you want to keep, then delete. Liked Songs is not listed.

### Why can't I shift+click or select multiple playlists on Spotify?
Spotify's library doesn't offer multi-select for deleting playlists. This extension adds a list with checkboxes for that.

### How do I remove duplicate, empty or imported playlists?
Scan your library, use the filter box to find them by name, then tick and delete. It does not detect duplicates automatically, so check before you confirm.

### Do I need Spotify Premium or an API key to mass delete playlists?
No. It works by clicking through the web player you are already logged in to.

## Features
- Scans your library and lists your playlists
- One checkbox each: **ticked is deleted, unticked stays**
- Select all, plus filter by name or owner
- Asks you to confirm, stops at the first failure, and has a Stop button
- No API key, no developer account, no data collection

## Install
1. Click **Code → Download ZIP** and unzip it.
2. Open `chrome://extensions` (or `brave://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder.
4. Open [open.spotify.com](https://open.spotify.com), log in and refresh.

## Use
1. Expand **Your Library**.
2. Click the extension icon, then **Show the panel**.
3. Click **Scan library**.
4. Tick what you want gone, then **Delete selected** and confirm.

> **Select all** ticks everything listed. Untick your favourites before deleting.

## Good to know
- Deleted by mistake? Try [Spotify's playlist recovery](https://www.spotify.com/account/recover-playlists/), available for a limited time.
- Spotify's interface must be in **English**. Open folders to include their playlists.
- It clicks through Spotify's page, so a Spotify redesign can break it.
- Automating the web player may be against Spotify's terms. Use at your own risk.
- Not affiliated with or endorsed by Spotify.

## License
[MIT](LICENSE) © Tanmay Verma

<p align="center">
  <a href="https://klavuro.online"><picture><source type="image/avif" srcset="docs/media/hero.avif"><img src="docs/media/hero.webp" width="100%" alt="Klavuro turns piano music into falling notes: two hands play the same song in ten different looks"></picture></a>
</p>

<h1 align="center">Klavuro</h1>

<p align="center">
  Drop in a recording of someone playing piano, or a MIDI file.<br>
  You get the notes, and a video of them that's ready to post.
</p>

<p align="center">
  <a href="https://klavuro.online/#download"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/buttons/windows-dark.svg"><img src="docs/media/buttons/windows-light.svg" height="46" alt="Download for Windows"></picture></a>
  &nbsp;
  <a href="https://klavuro.online/#download"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/buttons/mac-dark.svg"><img src="docs/media/buttons/mac-light.svg" height="46" alt="Download for Mac"></picture></a>
  &nbsp;
  <a href="https://klavuro.online/#download"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/buttons/linux-dark.svg"><img src="docs/media/buttons/linux-light.svg" height="46" alt="Download for Linux"></picture></a>
</p>

<p align="center">Free. No account, no watermark. Your songs never leave your computer.</p>

<br>

<h2 align="center">Drop a song in, press one button</h2>

<p align="center">
  <picture><source type="image/avif" srcset="docs/media/app.avif"><img src="docs/media/app.webp" width="100%" alt="The Klavuro app: a recording is dropped in, Klavuro listens to it, a look gets picked, and the video is made"></picture>
</p>

<p align="center">Klavuro writes down every note it hears and works out which hand played it.<br>Your real recording stays under the video, and you can save the notes as MIDI too.</p>

<br>

<h2 align="center">Put your own pictures behind it</h2>

<p align="center">
  <img src="docs/media/pictures.webp" width="100%" alt="Three moments of one video, with a mountain, a painted wave and a city at night behind the falling notes">
</p>

<p align="center">As many as you like, each one right where you want it in the song.</p>

<br>

<h2 align="center">Good to know</h2>

<details>
<summary><b>My computer warns me when I open it</b></summary>
<br>

That's normal. Klavuro isn't signed yet, because signing costs money every year. You only do this once:

- **Windows:** click **More info**, then **Run anyway**.
- **Mac:** open Klavuro and press **Done** (not Move to Trash). Then go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.

Only get Klavuro from [klavuro.online](https://klavuro.online) or from the [releases here](https://github.com/Suma-Udd/klavuro/releases/latest).

</details>

<details>
<summary><b>Which file do I need?</b></summary>
<br>

- **Windows:** the one ending in `windows-x64-Setup.exe`
- **Mac with an Apple chip** (most since late 2020)**:** `mac-arm64.dmg`
- **Mac with an Intel chip:** `mac-x64.dmg`
- **Linux:** `linux-x64.tar.gz`

They're all on the [release page](https://github.com/Suma-Udd/klavuro/releases/latest), under **Assets**. The Mac app needs macOS 13.4 or newer. The Linux app needs Ubuntu 22.04, Debian 12, Fedora 37 or anything newer. Unpack it and open **Klavuro** in the folder, or use the [line for the terminal](#good-to-know) below, which also puts it into your apps.

</details>

<details>
<summary><b>How do I update it?</b></summary>
<br>

Press the round arrow in the top left corner. Klavuro gets the new version and opens again by itself.

Is your Klavuro on the Mac older than 7.7? Then download the new one once and drag it onto Applications, over the old one. On Linux it's the same before 7.8: run the line for the terminal below once more, or download the new one.

</details>

<details>
<summary><b>Can I install it from a terminal?</b></summary>
<br>

Yes, and running it again updates it.

**Windows**, in PowerShell:

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://raw.githubusercontent.com/Suma-Udd/klavuro/main/scripts/install.ps1 | iex"
```

**Mac or Linux**, in Terminal:

```sh
curl -LsSf https://raw.githubusercontent.com/Suma-Udd/klavuro/main/scripts/install.sh | sh
```

</details>

<details>
<summary><b>Wasn't this called NoteFall?</b></summary>
<br>

Yes, until version 7.1. It's the same app, and the one you have updates like always.

</details>

<br>

<p align="center">
  <a href="https://klavuro.online">Website</a> &nbsp;·&nbsp;
  <a href="docs/guide.md">Guide</a> &nbsp;·&nbsp;
  <a href="https://github.com/Suma-Udd/klavuro/releases">What's new</a> &nbsp;·&nbsp;
  <a href="https://github.com/Suma-Udd/klavuro/issues/new/choose">Report a bug</a> &nbsp;·&nbsp;
  <a href="https://www.tiktok.com/@klavuro">TikTok</a> &nbsp;·&nbsp;
  <a href="https://www.instagram.com/klavuro/">Instagram</a>
</p>

<p align="center">
  <a href="docs/credits.md">Credits</a> &nbsp;·&nbsp;
  <a href="LICENSE">What you can do with it</a> &nbsp;·&nbsp;
  <a href="https://ko-fi.com/sumayer">Support Klavuro</a>
</p>

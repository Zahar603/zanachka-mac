# Zanachka

[Русский](README.ru.md)

A free notch app for Mac. Point at the notch and a panel opens with annotated screenshots, clipboard history, file shelves, a timer and reminders. Windows you pull out of it tuck into the edge of the screen. It also works on Macs without a notch.

**[Download for Mac](https://github.com/Zahar603/zanachka-mac/releases/latest/download/Zanachka.zip)** (version 1.9) · [Website](https://zahar603.github.io/zanachka-mac/en/)

macOS will warn at first launch that it doesn’t know the developer. Open System Settings → Privacy & Security and click Open Anyway. Found a bug? Open an [issue](https://github.com/Zahar603/zanachka-mac/issues).

![The panel](docs/panel-en.png)

## What it does

- **Screenshots.** Select an area, add an arrow, a label or mosaic, then save or copy. Marks can be moved and edited.
- **Clipboard.** Text, pictures and files, favourites on top, a separate window that stays above the others.
- **Shelf.** Shake the mouse while holding a file and a place to park it appears. Shelves stay on the panel and in the menu bar until you delete them.
- **Paths.** Copy the path of a file or folder on a shelf with one click, or all paths at once.
- **Screen edge.** Squeeze a separate window or press its button: it tucks into the edge as an icon and opens when you point at it.
- **Picture on top.** A screenshot or reference floats above other windows, with history.
- **Timer and reminders.** “Tomorrow at 10 call Ann”: the time is picked out of the text.
- **Search.** Apps, files, copied items and sums.
- **Print.** PDF preflight, outlining fonts through Adobe Acrobat, comparing versions, compression, TIFF CMYK.
- **Your own layout.** Widgets can be moved, stretched and added from a gallery.
- **Two languages.** English and Russian, switched in Settings.

## Requirements

- macOS 14 or later, Apple silicon.
- Outlining fonts needs Adobe Acrobat Pro.

## Data

Everything stays on your Mac, in `~/Library/Application Support/Polka`. The app goes online only for mail and Spotify covers, and only if you turn those on.

## Licence

Free for personal, non-commercial use. See [LICENSE](LICENSE).

## Credits

Built on [Shelfy](https://github.com/deep200315/Shelfy) and the shake detection from [Stash](https://github.com/sqweeet/stash), both under the MIT licence. The licence texts are in [Licenses](Licenses).

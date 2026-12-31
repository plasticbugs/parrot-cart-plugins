# YARG Rhythm for Parrot Cart

A five-lane rhythm game for the ColecoVision Parrot Cart, playing
Rock Band RB3 and Clone Hero/YARG song charts with in-plugin audio
conversion, USB guitar, SGM and F18A support. Not affiliated with YARC or YARG; chart
formats are read as documented by the community.

![Menu](docs/images/menu.svg)
![Difficulty select](docs/images/difficulty.svg)
![Gameplay](docs/images/gameplay.svg)

## How to use it

Copy `YARG.CVP` to `/PLUGINS` on the card. Put songs in `/YARG`:

- a Rock Band `.rb3con` package (Xbox 360 STFS `CON`/`LIVE`/`PIRS`;
  the `.mid` chart and `songs.dta` title/artist are read, the `.mogg`
  audio is converted by the plugin, see below). Files named `..._rb3con` with no dot work too,
  as does any STFS package found in `/YARG`, whatever its name
- a Clone Hero/YARG song `.zip` containing `notes.chart` (or
  `notes.mid`), `song.ini`, `song.mp3`/`song.ogg` or multi-stem
  `guitar/rhythm/bass/vocals/drums[_N]/keys.ogg` (all mixed),
  and optionally `album.png` (album.jpg is not decoded yet), in a folder inside the zip or at its
  root. The zip is never extracted whole; chart, art and audio
  are streamed out of it by the plugin
- a Clone Hero/YARG song `.7z` with the same contents. A solid 7z
  is one LZMA stream (dictionary up to 16 MB in Craig's Beatles
  archive, bigger than PSRAM), so it cannot be streamed like a
  zip: on first pick the plugin unpacks it once, budgeted with a
  progress bar (`*` cancels), to `/YARG/<song>.y7d/` (big stems
  split into `.00`, `.01`, ... parts), then converts and caches
  audio as usual. Later picks skip the unpack. Delete the
  `.y7d` folder to force a re-unpack. Copy/LZMA/LZMA2 folders
  only; BCJ/Delta/PPMd-filtered archives are not listed. Album
  art inside a 7z is not shown yet

The chooser lists RB3 packages and song zips: loose `.chart`,
`.mid` and `.sng` files in `/YARG` are not shown.

Or just start it: a built-in original demo riff plays with no files.
Pick with the stick, fire to start. If the song's chart has more
than one guitar difficulty, a difficulty screen follows: Easy,
Medium, Hard and Expert as charted, with note counts (levels the
chart does not have are greyed out). Strum/stick moves, frets or
keypad `1`-`4` select Easy to Expert, strum/fire/Start plays,
`*` goes back. Expert (or the highest charted) is the default;
your last choice is remembered for the next song. Songs charted
at one level only, and autoplay, go straight in. `*` quits a song back to the menu.
`#` in the menu toggles autoplay (the game plays itself; any key or
fire button stops it), and leaving the menu alone for ten seconds
starts the demo in autoplay as an attract mode.

## Controls

- USB keyboard: `1`-`5` or `A S D F G` are the frets (green to
  orange), Space or Enter strums. Hold the frets, strum on the note.
- Coleco controller: keypad `1`-`5` tap a lane, fire buttons strum
  with frets held on a keyboard or pad. The keypad reads one key at
  a time, so chords need the keyboard or a pad.
- USB guitar: plug it in (through a powered hub if needed) and
  play. Frets are green to orange, strum up or down on the note,
  whammy a held sustain for points and star power, tilt the neck
  up or press Back/Select to spend star power (double multiplier),
  Start pauses. In the menu, strum to move and green/Start picks.
  Rock Band solo frets tap without strumming while the solo flag
  is held. This covers Xbox 360/One guitars (wired, or wireless
  on the 360 receiver), PS3 and Wii Rock Band guitars on their
  USB dongles, PS3/PC Guitar Hero guitars, Wii guitars on a USB
  adapter, and generic HID guitars. Craig's real guitar (a wired
  Xbox 360 X-Plorer) shows in Pad Test as B A X Y L, and with
  that mapping Green/Red and Yellow/Blue came out swapped, so
  Xbox 360 and HID guitars default to A B Y X L (Green South,
  Red East, Yellow North, Blue West, Orange L). Orange and
  strum looked dead because
  cvin_update() consumed the latched pad tap before the guitar
  poll; the poll now runs first, and strum takes any d-pad
  direction, stick click, or left-stick deflection. The menu
  shows five fret lamps plus the
  raw pad word and left-stick axes to check by eye, and keypad
  `0` in the menu flips the frets either way. Six-fret (Guitar
  Hero Live) guitars are not supported as six-fret.
- USB pad: the face buttons in colour order (South, East, North,
  West) plus L are the five frets, d-pad up/down strums, Minus is
  star power, Plus pauses.

Open notes (a bar across all lanes) need a strum with no frets held.
Sustains score while the fret stays held.

## Sound, and the SGM

The song's own audio plays. When you pick a song, the plugin
converts its audio first: the `.mogg` inside an RB3 package, or
the `song.mp3`/`song.ogg` and stems inside a song zip or `.7z`.
It decodes them, mixes them to mono, resamples to 10,749 samples
a second (sound up to about 4.8 kHz), lifts the treble a little
for a TV speaker, evens out the loudness, and stores each sample
as one of 256 levels. Playback uses the Coleco sound chip as a
DAC: three tones held still, their volumes summed. The levels
are the movie player's, measured on a real console.

The console plays the samples through a stream in the plugin's
own kernel. Every sample takes exactly 333 Z80 cycles, and one
list of samples runs into the next in step, so there are no
gaps. The song's clock is the count of samples played, so the
notes stay with the music, and a slow picture can no longer
hold up the sound. Caches from before v0.24.0 (including the
v0.21-v0.23 SDK-rate caches) are ignored and converted again
once. Songs play up to about 7:10.

Conversion takes a while the first time (a progress bar shows;
`*` cancels), so the result is cached in
`/YARG` (created if missing, wherever the song was launched
from) as `<song>.yp00`, `<song>.yp01`, ... (parts, because a
file the cart makes is capped at 256 clusters; usually one part
on a real card), files the plugin made. Later plays load the
cache instead. Delete the `.ypNN` parts to force a re-convert.
An encrypted `.mogg` (no Ogg stream after its header) cannot be
decoded; those songs, and the demo, play a synthesised band
instead: the chart's vocal pitches, drum pattern and bass
rhythm on PSG, with the guitar lanes mapped into the song's
key. If a Super Game Module is plugged in, the
synthesised band also plays on its AY-3-8910, with a lower bass.
With a recording, the recording plays alone, as on any console.
Keypad `9` in the menu (shown when there's a module) adds drums
and bass from the chart on the AY. The chart has no bass notes,
only frets, so that bass is a guess at the song's key and can
clash. SGM RAM is not enabled.

## Extras in the package

If the package carries album art (`<song>_keep.png_xbox` in an
RB3 package, Harmonix DXT1/DXT5 bitmap; or `album.png` in a song
zip, 8-bit non-interlaced PNG), the plugin decodes it in-plugin:
a thumbnail with the album name, genre and year from
`songs.dta` in the chooser, and the art dimmed behind the
highway while playing, quantised to the Coleco palette.
Songs without art keep the sunset backdrop. A `.milo_xbox`
in these packages is lip-sync data, not a venue; it is noted
("+milo") but not rendered.

## Charts

RB3 packages and song zips are listed and played. Inside an RB3
package the `.mid` is read: PART GUITAR notes (all difficulties,
tempo map) plus the vocal, drum and bass tracks used for sound.
Inside a zip, `notes.chart` (Expert>Hard>Medium>Easy Single) or
`notes.mid` is read, with title/artist/album/genre/year from
`song.ini`. Other instruments and HOPO/tap rules are
not implemented; every note is strummed or tapped. Star power
fills on hits and whammyed sustains and doubles the multiplier
while it drains. No music or
charts are bundled; bring your own legally obtained song files.
The built-in demo is an original riff.

## Credits

- Parrot Cart SDK and frame kernel (gbkernel) by the Parrot Cart
  contributors, MIT; this plugin's kernel adds the SGM AY command.
- Pico SDK (BSD-3-Clause) and TinyUSB (MIT), via the Parrot kit.
- YARG is by YARC (LGPL-3.0); this is an independent reader of the
  community chart formats, no YARG code included.
- stb_vorbis by Sean Barrett (public domain / MIT), vendored as
  `src/stb_vorbis.inc` with the malloc paths removed (the decoder
  allocates from a PSRAM buffer). minimp3 by lieff (public
  domain / CC0), vendored as `src/minimp3.inc` with its decode
  scratch made static. DAC level table
  `src/pcm_table.h` made by `tools/mkpcmtable.py` from levels
  measured on a real console. The 10,749 Hz sample-stream kernel,
  resampler and loudness/limiter voicing are the v0.20.0
  "sound-A" fix, ported onto the .7z/difficulty/guitar work in
  v0.24.0.

## License

MIT, see LICENSE. Source: https://github.com/LennonNZ/parrot-yarg
(the `src/` folder with this README; chart parsing is
`src/chart.h`, the game and audio conversion are `src/main.c`,
the console kernel is `src/kernel.asm`).

ColecoVision is a trademark of its owner. This plugin isn't
made or approved by them. It is an unofficial homebrew plugin,
not affiliated with or endorsed by YARC or the YARG project.

## F18A

If the console has an F18A (or Pico9918) VDP, the kernel detects it at
start-up (unlock + status-register ID, GPU probe as fallback), loads a
vivid lane/art palette (true orange fifth lane), sets 32 sprites a
line, relocks, and the menu shows F18A. Stock TMS9918A: probe writes
alias registers 1/6/7 and are repaired by the normal VDP init; picture
unchanged. Palette stays loaded after exit until power-off, so the
cart menu keeps the slightly richer colours.

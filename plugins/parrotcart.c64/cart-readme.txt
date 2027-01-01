C64

A Commodore 64 for the
ColecoVision. It plays C64
cartridge games (.crt files),
disks (.d64) and single-file
programs (.prg). No tapes.

CONTROLS

On the console's controllers:

- Stick and left fire: the
  joystick
- Right fire: SPACE
- Keypad 1, 3, 5, 7: F1, F3,
  F5, F7
- Keypad 0: SPACE
- Keypad 2 and 4: the keys 1
  and 2
- Keypad 6: J
- Keypad *: RUN/STOP
- Keypad #: RETURN
- Keypad 9: swap joystick
  ports
- Keypad 8: whole picture or
  close-up
- Both fire buttons and # held
  for 2 seconds: PAL or NTSC
- Both fire buttons and 5:
  sampled sound or tones
- Both fire buttons and 0: the
  disk's programs, and the
  game's other disks
- RESET, or both fire buttons
  and * held for 2 seconds:
  back to the cart's menu

Controller 1 is joystick port
2, the one most games use, and
controller 2 is port 1. Keypad
9 swaps them.

On a USB game pad:

- D-pad or left stick: the
  joystick
- B or A: fire
- Y or ZR: SPACE
- X: RETURN
- Plus: F1. L: F3. R: F5. ZL:
  F7
- Minus: RUN/STOP
- Home: swap joystick ports
- L, R and Select (Minus) held
  for 2 seconds: PAL or NTSC
- L, R and ZL: sampled sound
  or tones
- L, R and ZR: the disk's
  programs, and the game's
  other disks
- Select and Start held for 2
  seconds: back to the menu

A USB keyboard is the C64's
keyboard, with the keys where
the C64 has them on a US
layout:

- Esc: RUN/STOP. Tab: CTRL.
  Alt: the Commodore key
- Backspace: DEL. Insert:
  INST. Home: CLR/HOME
- F1 to F8: as on the C64
- F9: swap joystick ports
- Ctrl+F9: the disk's
  programs, and the game's
  other disks
- F10: whole picture or
  close-up
- Ctrl+F10: sampled sound or
  tones
- F11 or Page Up: RESTORE
- F12: reset the C64
- Ctrl+F12: PAL or NTSC

DISKS

Open a .d64 from the menu and
its first program loads and
starts by itself, as if you
had typed LOAD"*",8,1 and RUN.
A disk loads in a second or
two, much faster than on a
real drive.

Hold both fire buttons and
press 0 for the disk page. The
game waits meanwhile. The page
lists:

- The game's other disks. When
  a game asks for disk 2, pick
  it, and the game goes on.
  They are found by name, in
  the same folder: Game (Disk
  1).d64 and Game (Disk
  2).d64, or Side A and Side
  B, or game1 and game2, up to
  8 of them.
- The programs on the disk in
  the drive. Pick one to start
  the C64 again with that one.
  Try this when the first
  program isn't the game.

Up and down move, left and
right move a page, the left
fire picks, and the right fire
goes back to the game.

Disks can have 35, 40 or 42
tracks, with or without error
bytes. A .zip with one or more
.d64 files in it works too.

Disks are only read. Nothing
changes your file, so a game
can't save its scores or your
place in it. The C64 is told
that the disk is write
protected.

Some games don't work from a
disk. Their fast loader or
copy protection runs inside
the disk drive, which has a
processor too, and the plugin
has no such processor. It says
"This needs a real disk drive"
when a game waits for one.
Look for another version of
the game: a .crt, a .prg or a
disk without the fast loader.
If a game asks whether to use
its fast loader, answer no.

PAL AND NTSC

A C64 is PAL (Europe, 50
pictures a second) or NTSC
(North America, 60). Most
games were made for PAL. An
NTSC C64 suits games made in
North America, and scrolling
is smoother on a ColecoVision,
which shows 60 pictures a
second too.

Changing it starts the game
again from the beginning, and
the screen says which one is
on. Some PAL games are too
fast on an NTSC C64, flicker,
or don't run at all, as on a
real one. A few that need
exact timing run on a real
NTSC C64 and not here. Change
it back for those.

The choice is kept for each
game, in /C64/PALNTSC.SAV on
the card. It has room for a
few hundred games and then
drops the oldest. Moving or
renaming a game forgets its
choice, and deleting the file
forgets them all.

Until you choose, the file's
name decides:

- NTSC as a word in the name
  is NTSC.
- (USA), (US) or (U) alone in
  brackets, round or square,
  is NTSC.
- PAL or fixed in the name,
  and (Europe) or (UK), are
  PAL.

If the name doesn't say, the
plugin shows a page as the
game starts. Press 1 for PAL
or 2 for NTSC (L or R on a USB
pad), and all games like it
start that way from then on.
Press fire to start in PAL and
be asked again next time. It
goes on by itself after 5
seconds. The same choice is on
the page you see when you
change a game.

WHAT IT NEEDS

- The C64's ROMs, which aren't
  included. Put these three
  files in /BIOS on the card:
  C64_Kernal.bin (8,192
  bytes), C64_Basic.bin (8,192
  bytes) and C64_Chargen.bin
  (4,096 bytes). Other names
  work too. If those aren't
  there, the plugin looks at
  every file of the right size
  in /BIOS and in the folders
  in it, and knows the C64's
  ROMs by what is in them.
  JiffyDOS and other
  countries' versions work,
  and so do a 16K file with
  BASIC and the Kernal, and
  MAME's c64.zip. If a ROM is
  missing or is the wrong
  file, the screen says which
  one.
- Games aren't included
  either. Put .crt, .d64 and
  .prg files in /C64 or any
  folder, and open one from
  the menu. With no file it
  starts BASIC.
- Cartridge types: normal 8K
  and 16K, Ultimax, Ocean, Fun
  Play, Super Games, System 3
  (C64GS), Dinamic, Zaxxon,
  Magic Desk, Simons' BASIC,
  Comal 80 and EasyFlash
  (without saving to it).
- For a USB pad or keyboard, a
  powered USB hub between it
  and the cart.

THE PICTURE AND THE SOUND

The C64 shows 320 by 200
pixels and the ColecoVision
256 by 192. The whole picture
is squeezed to fit: of every 5
columns, 2 that sit side by
side become one, and of every
25 lines, 2 become one. A line
one pixel wide is kept. The
close-up (keypad 8) shows the
middle 256 by 192 one for one
instead, which is sharper for
text.

Colours go to the nearest of
the TMS9918's. Like the
console's own games, each row
of 8 pixels has two colours,
so fine multicolour detail
loses a colour here and there.

The sound is the C64's SID
chip (the 6581), worked out in
the cart and played as
samples: its waveforms, pulse
width, envelopes, noise, ring
modulation, sync, filters, and
speech and drums played as
samples. The console gets
about 5,900 samples a second,
so nothing over 2.9 kHz is
heard and it's duller than a
real C64. The 6581's filter
also distorts loud sounds, and
that isn't done.

Samples take room that the
picture could use, so a busy
game shows fewer pictures a
second. Both fire buttons and
5 change to tones: the SID's
voices on the console's own
three tones and noise. The
picture is quicker, and the
sound is simpler. The
console's tones don't go under
109 Hz, so low notes play an
octave or two up, and filters,
ring modulation, sync, pulse
width and sampled speech are
lost. The same keys change it
back. The game goes on, and
the card keeps the choice for
each game (in /C64/PALNTSC.SAV
too).

SPEED

The C64 runs at its full speed
on the cart's 150 MHz, 50
frames a second for PAL and 60
for NTSC. The picture is sent
as fast as the console takes
it, so a game that scrolls the
whole screen shows fewer
pictures a second than it
draws.

CREDITS

- Frodo, the C64 emulator this
  is built on, by Christian
  Bauer, GPL 2.0 or later:
  https://frodo.cebix.net/
- FRANK C64, the RP2350 port
  of Frodo this started from,
  by Mikhail Matveev and
  DnCraptor, GPL 2.0 or later:
  https://github.com/rh1tech/f
  rank-c64
- reSID, the SID emulator by
  Dag Lem, GPL 2.0 or later.
  The SID here is written for
  this plugin, with reSID's
  measured tables of the
  6581's mixed waveforms and
  filter cutoffs, and was
  checked against it.
- VICE, which FRANK C64's
  VIC-II follows:
  https://vice-emu.sourceforge
  .io/
- Parrot Cart plugin template
  and SDK, by the Parrot Cart
  contributors, MIT:
  https://github.com/plasticbu
  gs/parrot-plugin-template
- TinyUSB, by Ha Thach and
  contributors, MIT:
  https://github.com/hathach/t
  inyusb
- Raspberry Pi Pico SDK, BSD
  3-Clause:
  https://github.com/raspberry
  pi/pico-sdk

Commodore 64 is a trademark of
its owner. This plugin isn't
made or approved by them.

Source:
https://github.com/plasticbugs
/parrot-plugin-c64

LICENSE

GPL-2.0-or-later. See LICENSE.
THIRD-PARTY.md lists the parts
that came from other projects.

BUILDING

cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-s
ninja -C build

That makes build/C64.CVP.

- vendor/frodo/: the C64
  (6510, VIC-II, CIAs,
  cartridges), Frodo's
  line-based core as FRANK C64
  has it, in C. See its
  VENDORED.md.
- src/: the plugin. drive.c is
  the disk drive's side of a
  disk, iec.c joins it to the
  C64's Kernal, autorun.c
  types the LOAD and RUN,
  disks.c finds a game's
  disks, and roms.c finds the
  ROMs. screen.c fits the
  picture, sound.c the sound
  (sidpcm.c the SID as
  samples, sid.c as tones),
  input.c the controls,
  machine.c runs the C64 a
  line at a time, and
  palntsc.c keeps PAL or NTSC
  for each game.
- test/run.sh c64 c64-basic
  c64-crt tries it on a model
  of the console. Without ROMs
  it checks the page that asks
  for them. With
  C64_BIOS=folder (the three
  ROM files) it starts BASIC
  and runs a small program,
  and with C64_CRT=game.crt
  too, a cartridge. c64-std
  tries PAL and NTSC,
  c64-sound samples and tones,
  c64-palntsc the file that
  keeps the choices, and
  c64-sid measures the SID's
  samples (no ROMs needed for
  those two). c64-drive checks
  the drive against a real
  1541's answers and c64-roms
  the look for the ROMs (no
  ROMs needed), and c64-disk
  runs disks made by
  test/mkdisk.py.
- test/diskrun.sh OUT builds a
  tool that runs a .d64 on a
  computer without the
  console, for trying many of
  them.
- test/bench.c is the speed
  bench for tools/armcount
  (its header has the
  commands).

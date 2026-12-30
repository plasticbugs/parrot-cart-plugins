AMSTRAD CPC

Plays Amstrad CPC 464 and 6128
games from disk images on your
ColecoVision.

SETUP

Copy the CPC's ROMs to the
card's /BIOS folder. This
plugin doesn't come with them.

- cpc6128.rom (32K): the CPC
  6128. os6128.rom with
  basic6128.rom works too.
- amsdos.rom (16K): the disk
  drive. cpcados.rom works
  too.
- cpc464.rom (32K): only if
  you want the CPC 464.
  os464.rom with basic464.rom
  works too.

Put your games in /Amstrad
CPC, or any folder. They can
be .dsk disk images and .sna
snapshots, zipped or not.
Press A on one in the card's
folders to start it. Started
from the menu without a file,
the plugin shows the CPC's
BASIC.

A game starts by itself when
its disk makes clear which
file to run. If not, pick the
file from the list. The plugin
remembers it.

CONTROLS

- Stick: the CPC's joystick
- Left fire: the joystick's
  fire button. Right fire is
  its second one.
- 0 to 9: the number keys
- *: the space bar
- #: the plugin's menu, with
  the game paused
- Controller 2: joystick 2
- Both fire buttons and * held
  for 2 seconds, or RESET:
  back to the cart's menu

THE MENU

- KEYBOARD: the CPC's keys
  over the game. Move with the
  stick, and press a key with
  left fire. SHIFT and CTRL
  stay down until you press
  them again. Right fire moves
  the keys to the other end of
  the screen. Press a number
  on the keypad to keep the
  marked key on it. # closes
  the keys.
- DISK and DISK B: change the
  disk. Left and right pick
  one from the game's set, and
  fire puts it in. The set is
  every file in the folder
  with the same name up to
  "(Disk 1".
- START WITH: another file on
  the disk
- SCREEN: the whole screen, or
  a close-up with every dot in
  its place
- MOVE THE CLOSE UP: move it
  with the stick, then press
  fire
- SOUND: SAMPLES plays the
  CPC's sound chip as it was.
  CONSOLE'S TONES plays it on
  the ColecoVision's chip.
- STICK: the joystick, the
  cursor keys with COPY, or Q,
  A, O, P with the space bar
- MACHINE: the 6128 or the
  464. AUTO picks the 464 if
  the file's name has 464 in
  it, and the 6128 if not.
- START AGAIN: switch the CPC
  off and on

These settings are kept for
each game, in /Amstrad CPC/CPC
settings.cfg.

USB

Plug a powered hub into the
cart for these.

- A game pad: the d-pad or
  left stick is the joystick,
  and B and A fire. L is
  RETURN, and R shows the
  keys. The right stick moves
  the close-up. A second pad
  is joystick 2.
- A keyboard: types what its
  keys say. F1 to F10 are the
  CPC's f1 to f9 and f0, F12
  is the plugin's menu, End is
  COPY and Delete is CLR.

GOOD TO KNOW

- The plugin never changes
  your disk images. What a
  game writes to its disk,
  such as a high score or a
  save, goes to a file next to
  the image, NAME.sav. Delete
  that file to have the disk
  as it was.
- The ColecoVision has 15
  colors and two for every 8
  dots across, so some screens
  show less than a CPC's.
- Screens wider than 256 dots
  are squeezed to fit. Use the
  close-up when small text is
  hard to read.
- Tapes (.cdt), the CPC Plus
  and cartridges don't work.

CREDITS

- Based on the Parrot Cart
  plugin template and SDK, by
  the Parrot Cart
  contributors, MIT:
  https://github.com/plasticbu
  gs/parrot-plugin-template
- The picture's encoder, from
  the Parrot Cart NES plugin,
  LGPL 2.1:
  https://github.com/plasticbu
  gs/parrot-plugin-nes
- The AY-3-8912, from MAME, by
  Couriersud, BSD 3-Clause:
  https://github.com/mamedev/m
  ame
- TinyUSB, by Ha Thach and
  contributors, MIT:
  https://github.com/hathach/t
  inyusb
- Raspberry Pi Pico SDK, BSD
  3-Clause:
  https://github.com/raspberry
  pi/pico-sdk

Amstrad and CPC are trademarks
of their owner. This plugin
isn't made or approved by
them.

LICENSE

MIT, except for the parts
above, which keep their own
licenses. Source:
https://github.com/plasticbugs
/parrot-plugin-cpc

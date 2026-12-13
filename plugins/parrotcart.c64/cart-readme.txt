C64

A Commodore 64 for the
ColecoVision. It plays C64
cartridge games (.crt files)
and single-file programs
(.prg). No disks or tapes.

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
- F10: whole picture or
  close-up
- F11 or Page Up: RESTORE
- F12: reset the C64

WHAT IT NEEDS

- The C64's ROMs, which aren't
  included. Put these three
  files in /BIOS on the card:
  C64_Kernal.bin (8,192
  bytes), C64_Basic.bin (8,192
  bytes) and C64_Chargen.bin
  (4,096 bytes).
- Games aren't included
  either. Put .crt and .prg
  files in /C64 or any folder,
  and open one from the menu.
  With no file it starts
  BASIC.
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

The SID's three voices play on
the console's three tones, at
their pitch and with their
envelopes. A voice playing
noise goes to the noise
channel. Filters, ring
modulation, sync and pulse
width are lost, and sampled
speech and drums are mostly
silent.

SPEED

The C64 runs at its full PAL
speed, 50 frames a second, on
the cart's 150 MHz. The
picture is sent as fast as the
console takes it, so a game
that scrolls the whole screen
shows fewer pictures a second
than it draws.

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
- src/: the plugin. screen.c
  fits the picture, sid.c the
  sound, input.c the controls,
  machine.c runs the C64 a
  line at a time.
- test/run.sh c64 c64-basic
  c64-crt tries it on a model
  of the console. Without ROMs
  it checks the page that asks
  for them. With
  C64_BIOS=folder (the three
  ROM files) it starts BASIC
  and runs a small program,
  and with C64_CRT=game.crt
  too, a cartridge.
- test/bench.c is the speed
  bench for tools/armcount
  (its header has the
  commands).

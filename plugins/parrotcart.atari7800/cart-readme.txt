ATARI 7800

Plays Atari 7800 games on the
ColecoVision. Press A on an
.a78 file in the cart's menu
and the game starts.

CONTROLS

- Stick: the 7800 joystick.
- Left fire button: button 1.
  Right fire button: button 2.
  Games with one button take
  either.
- Keypad 1 or #: Reset, which
  starts a game. 2 or *:
  Select. 3: Pause.
- Keypad 5 and 6: the left and
  right difficulty switches.
  Both start at A.
- Controller 2, or a second
  USB pad: player 2, or the
  second stick in Robotron
  2084. Any mix of controllers
  and pads works.
- A USB pad: the d-pad or left
  stick is the stick, B and A
  are buttons 1 and 2, + is
  Reset, - is Select, L or R
  is Pause. Player 1's right
  stick is the second stick.
- To make a USB pad player 2,
  hold Select (minus) on it
  and press R. To make it
  player 1, hold Select and
  press L. The other pad
  becomes the other player.
  With only one pad, this lets
  one person use the pad and
  the other a ColecoVision
  controller. The game sees
  Select too, so do it before
  you start a game.
- RESET, or both fire buttons
  and * held for 2 seconds:
  back to the cart's menu.

WHAT IT NEEDS

- Games as .a78 files of up to
  144 KB, anywhere on the
  card. Its folder is /A7800.
- The 7800 BIOS isn't needed.
  With MAME's 7800.u7 (CRC-32
  5d13730c) in /BIOS or
  /A7800, games start through
  it as on a real 7800.
- For game pads, a powered USB
  hub between them and the
  cart.

HOW IT DIFFERS FROM A REAL
7800

- The picture is squeezed from
  320 x 224 to 256 x 192, in
  the ColecoVision's 15
  colours, two in each row of
  8 pixels.
- The picture comes up to 30
  times a second, and less
  often when most of it
  changes at once, as when a
  game scrolls. The game
  itself runs at full speed.
- The TIA's two voices and the
  POKEY's four play as the
  console's three tones and
  noise, set once a frame.
  Sampled speech and sounds
  made by changing the volume
  quickly don't play.
- There's no XM module, High
  Score Cartridge, light gun,
  paddle or trackball. Carts
  with a POKEY at $0450 and
  Versaboard carts don't run.

When you go back to the menu,
its bottom line shows how the
game ran, for example 7800
30/s 0L 9.1ms 100%: pictures a
second, lists the console had
to run twice, the time a 7800
frame took, and the game's
speed.

CREDITS

- The Atari 7800 is MAME
  0.288's a7800 driver in C,
  BSD 3-Clause: a7800.cpp and
  maria.cpp by Dan Boris,
  Fabio Priuli, Mike Saarna
  and Robert Tuccitto, the
  cart slot by Fabio Priuli,
  the 6502 by Olivier
  Galibert, the 6532 by Curt
  Coder, and parts of the
  POKEY by Brad Oliver, Eric
  Smith and Juergen
  Buchmueller:
  https://github.com/mamedev/m
  ame
- The types of carts whose
  headers are wrong come from
  MAME's a7800 software list,
  CC0.
- MAME's scheduler, by Aaron
  Giles, in the kit's
  lib/sched, BSD 3-Clause.
- Parrot Cart plugin template,
  SDK and lib/, by the Parrot
  Cart contributors, MIT:
  https://github.com/plasticbu
  gs/parrot-plugin-template
- TinyUSB, by Ha Thach and
  contributors, MIT:
  https://github.com/hathach/t
  inyusb
- OGX-Mini's Xbox pad drivers,
  by wiredOpposite,
  OpenStickCommunity, Jason
  Skuby and Ryan Wendland,
  MIT:
  https://github.com/wiredoppo
  site/OGX-Mini
- Raspberry Pi Pico SDK, BSD
  3-Clause:
  https://github.com/raspberry
  pi/pico-sdk

Source:
https://github.com/plasticbugs
/parrot-plugin-atari7800

Atari 7800 is a trademark of
its owner. This plugin isn't
made or approved by them.

LICENSE

BSD-3-Clause. See LICENSE, and
src/LICENSE-MAME for the parts
from MAME. THIRD-PARTY.md
lists the parts that came from
other projects.

BUILDING

To build build/A7800.CVP:

cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-s
ninja -C build

It runs the cart at 200 MHz.
-DA7800_CLOCK=150 builds it
for 150 MHz, to compare.

test/a78/compare.sh GAME.a78
OUTDIR runs a game in MAME
0.288 and in the plugin's 7800
on your computer and compares
them frame by frame. It needs
MAME's a7800.zip and the BIOS
in the folder A7800_BIOS
names.

- docs/getting-started.md:
  installing the tools, and
  using the card
- docs/testing.md: the models,
  MAME and the speed bench
  (test/bench.c)

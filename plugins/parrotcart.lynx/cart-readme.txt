LYNX

Atari Lynx games on the
ColecoVision, at the Lynx's
size in the middle of the
screen, or bigger with the
same shape. A test version:
most games play, some slower
than on a Lynx.

CONTROLS

- Stick, or a USB pad's d-pad
  or left stick: the Lynx's
  d-pad
- Left fire, or a pad's A: A
- Right fire, or a pad's B: B
- Keypad 1, or a pad's L:
  Option 1
- Keypad 2, or a pad's R:
  Option 2
- Keypad #, or a pad's Start:
  Pause
- Keypad 3, or a pad's X: the
  picture bigger (the full
  width, or the full height
  when it's turned), or back
  to the Lynx's size
- Keypad 4, or a pad's Y:
  turns the picture for games
  played with the Lynx on its
  side, such as Klax. Each
  press goes on to the next
  way: turned clockwise,
  turned the other way,
  upright again. The stick
  turns with the picture.
- Keypad 5, or a pad's ZL:
  sampled sound off or on
  again. Games such as
  Robotron, Joust and Klax
  play their sound as samples,
  which the cart plays through
  the console's sound chip.
  That takes the cart a little
  longer each frame, and while
  they play, a picture that
  changes all over (a new
  screen) takes a few frames
  longer to show. With them
  off, those games have only
  their tones.
- Each game starts at the
  size, turn and sampled sound
  it had last time. A game
  whose .lnx file says it's
  played on its side starts
  turned that way.
- RESET, or both fire buttons
  and * held for 2 seconds
  (Select and Start on a USB
  pad): back to the cart's
  menu

WHAT IT NEEDS

- The Lynx's boot ROM,
  lynxboot.img (512 bytes), in
  /BIOS on the card. It isn't
  included: use your own copy.
- Games as .lnx files, or zips
  holding one, in /Atari Lynx.
  Press A on one in the card's
  folders to play it. Programs
  made with the BLL kit (.o
  files: homebrew, and a few
  unreleased games such as
  Lode Runner) play too, named
  .lnx or in a zip.
- For game pads, a powered USB
  hub between them and the
  cart, because the cart can't
  power them.
- The plugin keeps each game's
  picture size, turn and
  sampled sound in /Atari
  Lynx/LYNX.SAV, which it
  makes the first time it
  starts a game.

WHAT IT DOESN'T DO YET

- Games that save to the
  cart's EEPROM don't save.
- The menu's note shows how
  it's keeping up: pictures a
  second, lists the console
  ran again (L), the slowest
  list lately, and the lists
  with samples (S) when there
  were any.

CREDITS

- Handy, the Lynx emulator, by
  K. Wilkins, zlib, altered
  for the cart
  (vendor/handy/VENDORED.md):
  https://github.com/libretro/
  libretro-handy
- The picture encoder
  (lib/nescv), from the Parrot
  Cart NES plugin, by the
  Parrot Cart contributors,
  GNU LGPL 2.1:
  https://github.com/plasticbu
  gs/parrot-plugin-nes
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

Atari and Lynx are trademarks
of their owners. This plugin
isn't made or approved by
them.

Source:
https://github.com/plasticbugs
/parrot-plugin-lynx

LICENSE

MIT, except Handy (zlib) and
the picture encoder (GNU LGPL
2.1). See LICENSE.
THIRD-PARTY.md lists the parts
that came from other projects.

BUILDING

To build build/LYNX.CVP:

cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-s
ninja -C build

- src/main.c: the plugin: the
  card, the controls, the loop
- src/play.c: one TV frame:
  the Lynx run, its picture
  and sound into a list
- src/lynxpic.c: the LCD as
  the console's picture, a
  pixel for a pixel, or 1.6
  times as big, or turned a
  quarter turn (1:1 or 1.2
  times). Each Lynx colour is
  the console's nearest,
  except that two bright
  colours of different hues
  that would both get the same
  one (Klax's yellow and
  orange tiles) get one each.
- src/lynxsnd.c: the four
  channels on the console's
  sound chip, and the samples
  a game plays through the
  chip's tones as a DAC
- vendor/handy/: the Lynx
  (Handy, in C)
- test/bench.c: the plugin's
  work a list, for the kit's
  cycle counter
  (tools/armcount)

Tests: test/run.sh --plugin.
The game tests need a game and
the boot ROM of your own:
LYNX_GAME=game.lnx
LYNX_BIOS=lynxboot.img
test/run.sh --plugin.

- docs/getting-started.md:
  installing the tools, and
  using the card
- docs/testing.md: test/run.sh
  --plugin tries it on a model
  of the console
- docs/simulator.md:
  sim/run.sh src plays it in a
  window, with sound and
  controls
- docs/release-checklist.md:
  what to check before you tag
  a release

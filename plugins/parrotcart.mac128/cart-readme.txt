MACINTOSH 128K

Runs the original Macintosh
128K from your own ROM and
disk images.

This is a first version.
MacPaint and the Finder run,
but there's no sound and no
printing yet. Choosing Print
stops the Mac, and you have to
switch the console off and on.

CONTROLS

- USB mouse: moves the
  pointer, and its left button
  clicks
- USB keyboard: types. The
  Windows or Ctrl key is
  Command, and Alt is Option
- Stick: moves the pointer,
  faster while you hold it
- Left fire: clicks
- Right fire, or F1: changes
  between the full size view,
  which follows the pointer or
  your typing, and the whole
  screen at half size
- RESET, or both fire buttons
  and * held for 2 seconds
  (Select and Start on a USB
  pad): back to the cart's
  menu

WHAT IT NEEDS

- /MAC/MAC128K.ROM: the
  Macintosh 128K's 64 KB ROM
- /MAC/DISK1.DSK: a 400K disk
  image to start from, and
  /MAC/DISK2.DSK for a second
  drive. What the Mac writes
  goes back into these files,
  so keep copies. To use other
  disks, rename them on a
  computer.
- For a keyboard and a mouse,
  you need a powered USB hub
  between them and the cart,
  because the cart can't power
  them.

CREDITS

- The 68000 is Musashi, by
  Karl Stenerud, from MAME,
  BSD 3-Clause:
  https://github.com/mamedev/m
  ame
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

Source:
https://github.com/plasticbugs
/parrot-plugin-mac128

LICENSE

BSD-3-Clause. See LICENSE.
THIRD-PARTY.md lists the parts
that came from other projects.

BUILDING

To build build/MAC128.CVP:

cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-s
ninja -C build

- docs/getting-started.md:
  installing the tools, and
  using the card
- docs/features.md: the
  features and how to use them
- docs/testing.md: test/run.sh
  mac128 mac128-usb
  mac128-card tries it on a
  model of the console
- docs/simulator.md:
  sim/run.sh src plays it in a
  window, with sound and
  controls
- docs/release-checklist.md:
  what to check before you tag
  a release

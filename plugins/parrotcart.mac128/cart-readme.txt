MACINTOSH 128K

Runs the original Macintosh
128K from your own ROM and
disk images.

MacPaint, MacWrite and the
Finder run, and they print: to
PDF files on the card, and to
an AirPrint printer over
Wi-Fi. There's no sound yet.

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
- F2 on a USB keyboard, or
  keypad 1: the list of
  printers. Up and down move,
  Enter or left fire picks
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

PRINTING

Choose Print in the Mac's File
menu, as in 1984. Each page
becomes a PDF in /MAC/PRINTS
on the card, PAGE0001.PDF and
up. That needs no Wi-Fi.

[image: A page MacPaint
printed on a ColecoVision,
held up to the TV it was drawn
on]

To print on paper you need:

- a Raspberry Pi Pico 2 W with
  Parrot Wi-Fi 0.5.0 or later
  in the powered USB hub, set
  up for your Wi-Fi
- an AirPrint printer on the
  same network

Press F2 or keypad 1 and pick
the printer. The plugin
remembers it, and its name is
in /MAC/PRINTER.TXT. Pick "PDF
files on the card only" to
stop printing on paper. The
PDFs are saved either way.

You can also pick the printer
on the Mac. PRINTERS.DSK, from
the release, has a small
application for that. Copy it
to the card as /MAC/DISK2.DSK,
start the Mac from your own
disk and open Printers on the
second one.

The Mac's disk needs its
Imagewriter file, or the Mac
can't print. A line at the
bottom of the screen says how
a print is going, and what's
wrong if it fails.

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

- macapp/build.sh
  PRINTERS.DSK: the Mac
  application on its disk. It
  needs m68k-elf binutils and
  Python
- docs/printing.md: how a
  print gets from the Mac to
  the paper
- docs/mac-link.md: how a Mac
  program talks to the plugin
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

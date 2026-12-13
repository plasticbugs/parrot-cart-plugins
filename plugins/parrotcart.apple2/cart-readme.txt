APPLE IIE

An enhanced Apple IIe with
128K on the ColecoVision. It
boots disk images from the
card in two Disk II drives,
with a USB keyboard as its
keyboard and the controller as
its joystick.

CONTROLS

The controller, or a USB pad:

- Stick: the joystick (a pad's
  left stick is an analog one)
- Left fire (pad B): button 0,
  also Open Apple
- Right fire (pad A): button
  1, also Closed Apple
- Keypad 1: Y
- Keypad 3: N
- Keypad 2, 8, 4, 6: the up,
  down, left and right arrows
- Keypad 5 or 0: Space
- Keypad * (pad X): Esc
- Keypad # (pad Y): Return
- Keypad 7 (pad Select): the
  disk page
- Keypad 9, held a second:
  Ctrl-Reset
- Both fire buttons and * held
  2 seconds (pad Select and
  Start): back to the cart's
  menu

A USB keyboard:

- The keys type as on the
  Apple. Caps Lock starts on,
  as on a IIe.
- Left Alt or Command: Open
  Apple
- Right Alt or Command: Closed
  Apple
- Arrows: the Apple's arrows.
  Backspace is the left arrow.
- F11: the disk page
- Ctrl+F12: Ctrl-Reset
- Ctrl+Alt+F12: restart the
  Apple

The disk page:

- Puts a disk from the card in
  drive 1 or 2, swaps the
  drives, takes a disk out,
  and turns write protect on
  or off
- Sets hi-res to fit or crop,
  colour or black and white,
  and which half of 80-column
  text shows
- Has Ctrl-Reset and a restart
- Stick, arrows or keypad 2,
  4, 6, 8 choose. Left fire,
  keypad 5, # or Return does
  it. Right fire, keypad *, 0
  or Esc goes back.

WHAT IT NEEDS

- The enhanced Apple IIe's
  ROM, as APPLE2E.ROM (32,768
  bytes) in /BIOS. README.md
  on the plugin's page lists
  the other ROM files it
  takes.
- Disk images in /Apple II:
  .dsk, .do, .po, .nib and
  .woz (5.25-inch disks). Open
  one to boot it. Without one
  it starts at the BASIC
  prompt.
- For a keyboard or pads, a
  powered USB hub between them
  and the cart.

SAVING

- The disk you open is saved
  as the Apple writes to it.
  The changes go back into the
  same file on the card a
  moment later, and all of
  them when you leave.
- A disk you put in from the
  page starts write protected,
  so your other files stay as
  they are. Turn its write
  protect off on the page if a
  game needs to save to it.
- A .woz disk keeps its
  changes until you leave.
  They aren't written to the
  card.
- Keep copies of disks you
  care about.

THE PICTURE

- 40-column text, lo-res,
  hi-res and double hi-res.
  The console has 256 dots
  across and 2 colours in each
  8 dots, so colours bleed a
  little at their edges.
- Hi-res is 280 dots wide.
  Fit, the default, squeezes
  it into 256. Crop shows the
  middle 256 dot for dot.
- 80-column text shows 40
  columns at a time: the half
  with the cursor, or the half
  you pick on the page.
- The speaker plays through
  the console's sound chip.
  There's no Mockingboard.

CREDITS

- MII's 65C02 and floppy code,
  by Michel Pollet, MIT:
  https://github.com/buserror/
  mii_emu
- FRANK Apple, the RP2350
  Apple IIe this is ported
  from, by Mikhail Matveev,
  MIT:
  https://github.com/rh1tech/f
  rank-apple
- FRANK Apple credits Apple2TS
  for Apple II details, by
  Chris Torrence and Michael
  Morrison, CC BY-SA 4.0:
  https://github.com/ct6502/ap
  ple2ts
- Parrot Cart SDK, by the
  Parrot Cart contributors,
  MIT:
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

Apple IIe is a trademark of
its owner. This plugin isn't
made or approved by them.

MIT license. Source:
https://github.com/plasticbugs
/parrot-plugin-apple2

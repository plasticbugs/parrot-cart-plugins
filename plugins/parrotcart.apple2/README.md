# Apple IIe

An enhanced Apple IIe with 128K on the ColecoVision. It boots disk images from the card in two Disk II drives, with a USB keyboard as its keyboard and the controller as its joystick.

## Controls

The controller, or a USB pad:

- Stick: the joystick (a pad's left stick is an analog one)
- Left fire (pad B): button 0, also Open Apple
- Right fire (pad A): button 1, also Closed Apple
- Keypad 1: Y
- Keypad 3: N
- Keypad 2, 8, 4, 6: the up, down, left and right arrows
- Keypad 5 or 0: Space
- Keypad \* (pad X): Esc
- Keypad # (pad Y): Return
- Keypad 7 (pad Select): the disk page
- Keypad 9, held a second: Ctrl-Reset
- Both fire buttons and \* held 2 seconds (pad Select and Start): back to the cart's menu

A USB keyboard:

- The keys type as on the Apple. Caps Lock starts on, as on a IIe.
- Left Alt or Command: Open Apple
- Right Alt or Command: Closed Apple
- Arrows: the Apple's arrows. Backspace is the left arrow.
- F11: the disk page
- Ctrl+F12: Ctrl-Reset
- Ctrl+Alt+F12: restart the Apple

The disk page:

- Puts a disk from the card in drive 1 or 2, swaps the drives, takes a disk out, and turns write protect on or off
- Sets hi-res to fit or crop, colour or black and white, and which half of 80-column text shows
- Has Ctrl-Reset and a restart
- Stick, arrows or keypad 2, 4, 6, 8 choose. Left fire, keypad 5, # or Return does it. Right fire, keypad \*, 0 or Esc goes back.

## What it needs

- The enhanced Apple IIe's ROM, as APPLE2E.ROM (32,768 bytes) in /BIOS. The other files it takes are below.
- Disk images in /Apple II: .dsk, .do, .po, .nib and .woz (5.25-inch disks). Open one to boot it. Without one it starts at the BASIC prompt.
- For a keyboard or pads, a powered USB hub between them and the cart.

## Saving

- The disk you open is saved as the Apple writes to it. The changes go back into the same file on the card a moment later, and all of them when you leave.
- A disk you put in from the page starts write protected, so your other files stay as they are. Turn its write protect off on the page if a game needs to save to it.
- A .woz disk keeps its changes until you leave. They aren't written to the card.
- Keep copies of disks you care about.

## The picture

- 40-column text, lo-res, hi-res and double hi-res. The console has 256 dots across and 2 colours in each 8 dots, so colours bleed a little at their edges.
- Hi-res is 280 dots wide. Fit, the default, squeezes it into 256. Crop shows the middle 256 dot for dot.
- 80-column text shows 40 columns at a time: the half with the cursor, or the half you pick on the page.
- The speaker plays through the console's sound chip. There's no Mockingboard.

## The ROM files

The plugin looks in /BIOS, then in /Apple II, and knows each file by its size and contents, so the names don't matter. MAME's zips work too, named as MAME names them (apple2ee.zip, apple2e.zip, a2diskii.zip). It takes the enhanced IIe's ROM over the original one when both are there.

| File | Size | What |
|---|---|---|
| APPLE2E.ROM | 32,768 | the enhanced IIe's ROM, with the Disk II's boot ROM in it |
| APPLE2EU.ROM | 32,768 | the same for the original (unenhanced) IIe |
| APPLEIIE.ROM, or the original IIe's 16K ROM | 16,384 | $C000-$FFFF only (add the Disk II ROM) |
| 342-0304-a.e10 and 342-0303-a.e8 | 8,192 each | the enhanced IIe's ROM as two chips (add the Disk II ROM) |
| 342-0135-b.64 and 342-0134-a.64 | 8,192 each | the original IIe's ROM as two chips (add the Disk II ROM) |
| 341-0027-a.p5 | 256 | the Disk II's boot ROM |
| 342-0265-a.chr | 4,096 | the enhanced IIe's video ROM: its own letters and MouseText |
| 342-0133-a.chr | 4,096 | the original IIe's video ROM |
| apple2eu-character.rom | 4,096 | the original IIe's video ROM, another copy of it |

Without a video ROM the text is drawn in the cart's font, and MouseText shows as capital letters. Without a Disk II ROM the Apple has no disk drive. When nothing fits, the plugin says "Needs APPLE2E.ROM in /BIOS".

## 80 columns and double hi-res

- 80-column text is 560 dots wide, more than twice the console's 256. The plugin shows 40 of the columns, the half with the cursor (it follows the 80-column firmware), or the left or right half if you pick one on the page.
- Double hi-res is 140 colours across. It's squeezed into 256 dots like hi-res, so fine text in it is hard to read.

## Speed

The Apple runs at its own speed, 1.02 MHz, on the cart's 150 MHz. Each TV frame the plugin runs the Apple for a frame's worth of its cycles and sends the lines of its screen that changed. A frame takes the cart 6.5 to 10 ms of its 16.8 (14 at most, when the whole screen changes or a disk is loading).

## Credits

- MII's 65C02 and floppy code, by Michel Pollet, MIT: <https://github.com/buserror/mii_emu>
- FRANK Apple, the RP2350 Apple IIe this is ported from, by Mikhail Matveev, MIT: <https://github.com/rh1tech/frank-apple>
- FRANK Apple credits Apple2TS for Apple II details, by Chris Torrence and Michael Morrison, CC BY-SA 4.0: <https://github.com/ct6502/apple2ts>
- Parrot Cart SDK, by the Parrot Cart contributors, MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- TinyUSB, by Ha Thach and contributors, MIT: <https://github.com/hathach/tinyusb>
- Raspberry Pi Pico SDK, BSD 3-Clause: <https://github.com/raspberrypi/pico-sdk>

Apple IIe is a trademark of its owner. This plugin isn't made or approved by them.

## License

MIT: see `LICENSE`. `THIRD-PARTY.md` lists the parts that came from other projects, and `vendor/mii/VENDORED.md` what changed in MII's code.

Source: <https://github.com/plasticbugs/parrot-plugin-apple2>

## Building

```sh
cmake -B build -G Ninja -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

That makes `build/APPLE2E.CVP`. `CART-README.md` is the text the cart shows, and this file is the whole story.

## Testing

- `test/run.sh apple2e apple2e-norom apple2e-boot apple2e-usb` runs the plugin on the kit's model of the console. The last two boot the Apple, so they need your own ROM: set `A2E_ROM` to the path of your APPLE2E.ROM. They use a test disk the tests make (`test/apple2/mkdisk.py`).
- `test/apple2/build.sh /tmp/a2run` builds the Apple alone for the Mac, for checking disks and pictures quickly (`test/apple2/a2run.c` lists its settings).
- `test/bench.c` is the bench for the kit's `tools/armcount`, which counts the cart's time for each frame.

The kit's docs are in `docs/`: getting-started.md, features.md, testing.md, simulator.md and release-checklist.md.

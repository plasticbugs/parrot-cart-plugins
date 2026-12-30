# ZX Spectrum

Plays ZX Spectrum games from disks, tapes and snapshots on your ColecoVision.

## Setup

Copy the Spectrum's ROMs to the card's `/BIOS` folder. This plugin doesn't come with them.

- `plus3.rom` (64K): the Spectrum +3, for disks. Its four 16K parts, `plus3-0.rom` to `plus3-3.rom`, work too.
- `48.rom` (16K): the 48K Spectrum, for most tapes and snapshots.
- `128.rom` (32K): the 128K Spectrum, for 128K tapes and snapshots. `plus2.rom` works too.

Other names work as well, because the plugin knows the usual ROMs by what's in them.

Put your games in `/ZX Spectrum`, or any folder. They can be `.tap`, `.tzx`, `.z80`, `.sna`, `.szx`, `.dsk` and `.ipf` files, zipped or not. Press A on one in the card's folders to start it. A disk or a tape loads by itself. Started from the menu without a file, the plugin shows BASIC.

## Controls

- Stick and left fire: a Kempston joystick
- Right fire: SPACE
- 0 to 9: the number keys
- \*: ENTER
- \#: the plugin's menu, with the game paused
- Controller 2: player 2's joystick
- Both fire buttons and \* held for 2 seconds, or RESET: back to the cart's menu

If a game doesn't move, choose its joystick in the game's menu, or change STICK in the plugin's menu.

## The menu

- KEYBOARD: the Spectrum's keys over the game. Move with the stick, and press a key with left fire. CAPS SHIFT and SYMBOL SHIFT stay down for the next key. Right fire moves the keys to the other end of the screen. Press a number on the keypad to keep the marked key on it. \# closes the keys.
- SAVE STATE and LOAD STATE: keep the game as it is now, and go back to it. Each game has one.
- DISK or CASSETTE: left and right pick another one of the game's, and fire puts it in. They are the files in the folder with the same name up to "(Disk 1", "(Side A" or "(Tape 1". SAVE DISK is an empty disk for a game that saves on one.
- SIDE: turn a two-sided disk over
- TAPE: left and right wind it, and fire plays or stops it
- START WITH: another program on the disk
- STICK: Kempston, Sinclair 1 or 2, Cursor, Q A O P with SPACE or M, or OWN KEYS
- RIGHT FIRE: the key it presses
- PLAYER 2: the second joystick
- SOUND: SAMPLES plays the beeper and the sound chip as they were. CONSOLE'S TONES plays the sound chip on the ColecoVision's, and the beeper still as samples.
- MACHINE: 48K, 128K, +2 or +3. AUTO picks it from the file.
- START AGAIN: switch the Spectrum off and on

These settings are kept for each game, in `/ZX Spectrum/ZX settings.cfg`.

## USB

Plug a powered hub into the cart for these.

- A game pad: the d-pad or left stick is the joystick, and B and A are the fire buttons. L is ENTER, and R shows the keys. A second pad is player 2.
- A keyboard: types what its keys say. Shift is CAPS SHIFT and Ctrl is SYMBOL SHIFT. Esc is BREAK, and F12 is the plugin's menu.

## Good to know

- The plugin never changes your files. What a game writes to its disk goes to a file next to it, `NAME.sav`, and a saved state to `NAME.state`. Delete them to start fresh.
- Every dot of the Spectrum's picture is in its place. The ColecoVision has 15 colors of its own, so they are the nearest ones: bright magenta looks pink.
- Games run at full speed. Most show all 50 of the Spectrum's pictures a second, and the busiest scenes fewer.
- Some games stop at a question about a word in their manual. Those need the manual.
- Not in it: the Microdrive, the +3's drive B, printers, and saving to a tape.

## Credits

- Based on the Parrot Cart plugin template and SDK, by the Parrot Cart contributors, MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- The disk controller and more, from the Parrot Cart Amstrad CPC plugin, MIT: <https://github.com/plasticbugs/parrot-plugin-cpc>
- The AY-3-8912, from MAME, by Couriersud, BSD 3-Clause: <https://github.com/mamedev/mame>
- TinyUSB, by Ha Thach and contributors, MIT: <https://github.com/hathach/tinyusb>
- Raspberry Pi Pico SDK, BSD 3-Clause: <https://github.com/raspberrypi/pico-sdk>

ZX Spectrum is a trademark of its owner. This plugin isn't made or approved by them.

## License

MIT, except for the parts above, which keep their own licenses. Source: <https://github.com/plasticbugs/parrot-plugin-zxspectrum>

`LICENSE` has the MIT license, and `THIRD-PARTY.md` lists the parts that came from other projects.

## Building

```sh
cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

That makes `build/ZX.CVP`. `docs/getting-started.md` says how to install the tools.

## Testing

- `test/run.sh --plugin` runs the plugin on models of the console, the card and the USB port, and `sim/test.sh` runs it in the simulator. No Spectrum ROM or game is needed: `test/files/mkfiles.py` makes small ROMs and a game file of each kind.
- `sh test/host.sh build/host` builds the Spectrum alone for your computer, to run games fast and compare them with MAME. `build/host` lists its options.
- `sh test/bench.sh build/bench.elf` builds the work of a list for `tools/armcount`.

## How it works

- `src/specz80.c`, `zx.c`: the Z80 and the ULA with the memory they share, timed to the clock for each model
- `src/fdc.c`, `disk.c`: the +3's disk controller, reading a track's bits, and the disk images made into them. `.ipf` files are decoded from the format's public description.
- `src/tape.c`, `snap.c`: tapes, as blocks for the ROM's loader or as pulses, and snapshots
- `src/zxvid.c`: the picture, taken as the beam goes down the screen, and what changed of it sent to the console
- `src/zxsnd.c`: the sound, as samples or as tones
- `src/catalog.c`, `start.c`, `typist.c`: what a file is, how it starts, and the keys typed for it
- `src/store.c`: the card, the ROMs, the `.sav` and `.state` files, the settings
- `src/pages.c`, `main.c`: the pages, the keyboard, the controls, the lists

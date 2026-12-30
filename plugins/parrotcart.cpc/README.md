# Amstrad CPC

Plays Amstrad CPC 464 and 6128 games from disk images on your ColecoVision.

## Setup

Copy the CPC's ROMs to the card's `/BIOS` folder. This plugin doesn't come with them.

- `cpc6128.rom` (32K): the CPC 6128. `os6128.rom` with `basic6128.rom` works too.
- `amsdos.rom` (16K): the disk drive. `cpcados.rom` works too.
- `cpc464.rom` (32K): only if you want the CPC 464. `os464.rom` with `basic464.rom` works too.

Put your games in `/Amstrad CPC`, or any folder. They can be `.dsk` disk images and `.sna` snapshots, zipped or not. Press A on one in the card's folders to start it. Started from the menu without a file, the plugin shows the CPC's BASIC.

A game starts by itself when its disk makes clear which file to run. If not, pick the file from the list. The plugin remembers it.

## Controls

- Stick: the CPC's joystick
- Left fire: the joystick's fire button. Right fire is its second one.
- 0 to 9: the number keys
- \*: the space bar
- \#: the plugin's menu, with the game paused
- Controller 2: joystick 2
- Both fire buttons and \* held for 2 seconds, or RESET: back to the cart's menu

## The menu

- KEYBOARD: the CPC's keys over the game. Move with the stick, and press a key with left fire. SHIFT and CTRL stay down until you press them again. Right fire moves the keys to the other end of the screen. Press a number on the keypad to keep the marked key on it. \# closes the keys.
- DISK and DISK B: change the disk. Left and right pick one from the game's set, and fire puts it in. The set is every file in the folder with the same name up to "(Disk 1".
- START WITH: another file on the disk
- SCREEN: the whole screen, or a close-up with every dot in its place
- MOVE THE CLOSE UP: move it with the stick, then press fire
- SOUND: SAMPLES plays the CPC's sound chip as it was. CONSOLE'S TONES plays it on the ColecoVision's chip.
- STICK: the joystick, the cursor keys with COPY, or Q, A, O, P with the space bar
- MACHINE: the 6128 or the 464. AUTO picks the 464 if the file's name has 464 in it, and the 6128 if not.
- START AGAIN: switch the CPC off and on

These settings are kept for each game, in `/Amstrad CPC/CPC settings.cfg`.

## USB

Plug a powered hub into the cart for these.

- A game pad: the d-pad or left stick is the joystick, and B and A fire. L is RETURN, and R shows the keys. The right stick moves the close-up. A second pad is joystick 2.
- A keyboard: types what its keys say. F1 to F10 are the CPC's f1 to f9 and f0, F12 is the plugin's menu, End is COPY and Delete is CLR.

## Good to know

- The plugin never changes your disk images. What a game writes to its disk, such as a high score or a save, goes to a file next to the image, `NAME.sav`. Delete that file to have the disk as it was.
- The ColecoVision has 15 colors and two for every 8 dots across, so some screens show less than a CPC's.
- Screens wider than 256 dots are squeezed to fit. Use the close-up when small text is hard to read.
- Tapes (`.cdt`), the CPC Plus and cartridges don't work.

## Credits

- Based on the Parrot Cart plugin template and SDK, by the Parrot Cart contributors, MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- The picture's encoder, from the Parrot Cart NES plugin, LGPL 2.1: <https://github.com/plasticbugs/parrot-plugin-nes>
- The AY-3-8912, from MAME, by Couriersud, BSD 3-Clause: <https://github.com/mamedev/mame>
- TinyUSB, by Ha Thach and contributors, MIT: <https://github.com/hathach/tinyusb>
- Raspberry Pi Pico SDK, BSD 3-Clause: <https://github.com/raspberrypi/pico-sdk>

Amstrad and CPC are trademarks of their owner. This plugin isn't made or approved by them.

## License

MIT, except for the parts above, which keep their own licenses. Source: <https://github.com/plasticbugs/parrot-plugin-cpc>

`LICENSE` has the MIT license, and `THIRD-PARTY.md` lists the parts that came from other projects.

## Building

```sh
cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

That makes `build/CPC.CVP`. `docs/getting-started.md` says how to install the tools.

## Testing

- `sh test/run.sh cpc cpc-card cpc-usb` runs the plugin on models of the console, the card and the USB port. No Amstrad ROM is needed: `test/rom` has a small one written for these tests, with a built copy.
- `sh test/host.sh build/host` builds the CPC alone for your computer, to run games fast and compare them with MAME. `build/host` lists its options.
- `sh test/bench.sh build/bench.elf` builds the work of a list for `tools/armcount`.

## How it works

- `src/cpcz80.c`, `cpc.c`: the Z80, the gate array, the 6845, the 8255, timed to the microsecond
- `src/fdc.c`, `dsk.c`: the disk controller, the disk images and which file to run
- `src/cpcvid.c`: the picture, drawn as the beam goes down the screen, in the console's colors
- `src/cpcsnd.c`: the sound, as samples or as tones
- `src/store.c`: the card, the ROMs, the `.sav` files, the settings
- `src/pages.c`, `main.c`: the pages, the keyboard, the controls, the lists

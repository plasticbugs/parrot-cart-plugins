# WonderSwan

Plays WonderSwan and WonderSwan Color games from the card: `.ws` and `.wsc` files, zipped or not. You need games of your own. No boot ROM is needed.

Press A on a game in the card's folders to start it. A big game takes up to 10 seconds to load.

## Controls

A game made for holding the WonderSwan flat:

- Stick: the X pad
- Left fire: B
- Right fire: A
- 2, 6, 8 and 4: Y1, Y2, Y3 and Y4 (up, right, down and left)

A game made for holding it on its side comes up turned, and the controls turn with it:

- Stick: the Y pad, which moves in these games
- Left fire: the bottom button of the X pad
- Right fire: the right button of the X pad
- 2, 6, 8 and 4: the X pad's four buttons, as they lie
- 1: A
- 3: B
- 7 and 9: move the view up and down, when it moves

Every game:

- \*: Start
- #: the options
- Both fire buttons and \* for 2 seconds, or RESET: back to the cart's menu

A USB game pad, flat:

- D-pad or left stick: the X pad
- B: B
- A: A
- X, R, Y and L, or the right stick: Y1, Y2, Y3 and Y4
- + is Start, - is the options

A USB game pad, on its side:

- D-pad or left stick: the Y pad
- X, A, B and Y, or the right stick: the X pad's four, as they lie
- R: A
- L: B
- ZL and ZR: move the view

## Options

Press # in a game. Sound, view and controls are kept for each game.

- Sound: samples is all of the WonderSwan's sound, voices too. Tones is plainer, and gives the picture more time.
- View: flat, on its side with all 224 lines squeezed into the TV's 192, or on its side at full size with a view that moves
- Save the state, load the state: one for each game
- Reset the game

## Saves

- A game's save is next to it on the card, with its name and `.sav`. It is written a moment after the game saves, and when you leave.
- The saved state is there too, with `.state`.
- The name and birthday kept in a WonderSwan are in `/WonderSwan/WSWAN.SYS`.

## Good to know

- Games run at their right speed. The picture changes 10 to 40 times a second, not 75, so quick scrolling is less smooth.
- The console has 15 colors, so each of the game's gets the nearest in its family.
- There is no link cable, and no second player.
- For game pads you need a powered USB hub.

## Credits

- Picture encoder from the NES plugin, by the Parrot Cart contributors, LGPL 2.1
- Sound chip details from MAME's WonderSwan sound, by Wilbert Pol, BSD 3-Clause: <https://github.com/mamedev/mame>
- Parrot Cart plugin template and SDK, by the Parrot Cart contributors, MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- TinyUSB, by Ha Thach and contributors, MIT: <https://github.com/hathach/tinyusb>
- Raspberry Pi Pico SDK, BSD 3-Clause: <https://github.com/raspberrypi/pico-sdk>

WonderSwan is a trademark of its owner. This plugin isn't made or approved by them.

## License

MIT (`LICENSE`), but for the parts in `THIRD-PARTY.md`, which keep theirs: `lib/nescv/` is LGPL 2.1, and `src/wssnd.c` follows MAME's BSD 3-Clause source (`src/LICENSE-wssnd.txt`).

Source: <https://github.com/plasticbugs/parrot-plugin-wonderswan>

## Building

```sh
cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

That makes `build/WSWAN.CVP`. The code:

- `src/ws.c`, `wscpu.c`, `wsops.c`, `wsvid.c`, `wssnd.c`: the WonderSwan (machine, CPU, instructions, picture, sound)
- `src/game.c`: the console's lists, one after another, each with 100 samples and as much of a picture as there is time for
- `src/view.c`, `wscolor.c`, `tones.c`: the picture and sound as the console has them
- `src/main.c`, `ctl.h`, `page.c`, `card.c`, `load.c`: the plugin around it

## Tests

`test/ws/README.md` says how it was compared with MAME and how to do it again. `test/run.sh --plugin` and `sim/test.sh --plugin` run the plugin on models of the console, with two small games of our own that are in `test/ws/`.

# Real Video Poker

A video poker machine like the ones in casinos, for Parrot Cart on the ColecoVision, at a quarter a coin. You start with $100 in credits. Bet one to five coins, and hold the cards you want before the draw. A royal flush pays 4000 coins at five coins bet, so play five for the best return.

Copy `VPOKER.CVP` into the card's `/PLUGINS` folder and start it from Apps on the menu's Home page.

## The games

Each game has the pay table casinos use, and returns what those machines return with perfect play.

- Jacks or Better 9/6: 99.54%
- Bonus Poker 8/5: 99.17%
- Double Bonus 10/7: 100.17%
- Double Double Bonus 9/6: 98.98%
- Deuces Wild 25/15/9/4/4/3/2/1: 98.91%. Every 2 is wild, and says WILD on the card.

Left and right change the game on the title and between hands. Press \* on the title to set the bet.

In the game options (keypad 0) you can also set:

- Five Hands: the cards you hold go to four more hands, and each of the five draws from a fresh deck
- The tutor: it marks the best cards to hold, and after the draw says what the best hold was worth if you held something else
- The progressive: each game has a meter that starts at $1,000 and grows by half a cent for each dollar bet. A royal flush at five coins wins it. It starts on. With it off, that royal pays 4000 coins.
- Sound: on, quiet or off.

## Controls

On the console's controller:

- Keypad 1 to 5: hold a card, or let it go
- Left fire: deal, then draw
- Stick and right fire: pick a card and hold it
- Keypad \*: bet one coin
- Keypad #: bet five coins and deal
- Keypad 0: game options
- Stick left and right: change the game, on the title and between hands

On a USB game pad:

- D-pad: pick a card
- A: hold it
- B: deal, then draw
- L: bet one coin
- R: bet five coins and deal
- Start (+): game options
- D-pad left and right: change the game, on the title and between hands

On a USB keyboard:

- 1 to 5: hold a card
- Space or Enter: deal, then draw
- B: bet one coin
- M: bet five coins and deal
- 0 or Tab: game options
- Left and right arrows: change the game, on the title and between hands

On any of them:

- RESET, or both fire buttons and \* held for 2 seconds (Select and Start on a USB pad): back to the cart's menu

## What it needs

- The credits, the meters and the game options are saved in `/Video Poker/VPOKER.SAV`. The game makes the folder `/Video Poker` on the card when it starts, if the card hasn't one.
- Game pads and a keyboard go in a powered USB hub, and the hub into the cart, because the cart can't power them.

## Credits

- Pay tables and returns as published by the Wizard of Odds: <https://wizardofodds.com/games/video-poker/>. The tutor's hold lists start from that site's strategies.
- Lua 5.4.8, by Roberto Ierusalimschy, Luiz Henrique de Figueiredo and Waldemar Celes at PUC-Rio, MIT: <https://www.lua.org>
- Parrot Cart plugin template and SDK, by the Parrot Cart contributors, MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- TinyUSB, by Ha Thach and contributors, MIT: <https://github.com/hathach/tinyusb>
- OGX-Mini's Xbox pad drivers, by wiredOpposite, OpenStickCommunity, Jason Skuby and Ryan Wendland, MIT: <https://github.com/wiredopposite/OGX-Mini>
- Raspberry Pi Pico SDK, BSD 3-Clause: <https://github.com/raspberrypi/pico-sdk>

## License

MIT. See LICENSE. Lua keeps its MIT license, in `lua/vendor/lua-5.4.8/LICENSE`. THIRD-PARTY.md lists the parts that came from other projects.

## Building

The game is `src/main.lua`, a Lua script that the build puts inside the plugin (docs/lua.md, "Your script as an app"). It is the same file as the Lua plugin's example `videopoker.lua`, whose tests are in the Lua plugin's repository (`lua/test/videopoker_test.lua` and `lua/test/videopoker_ev.c`). To build `build/VPOKER.CVP`:

```sh
cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

- `sim/lua.sh .` plays it in a window, with sound and controls, as the cart starts it from Apps. Its card is a folder in `build-sim/`, and `sim/lua.sh . --no-home` starts it on one without `/Video Poker`
- `test/run.sh vpoker vpoker-usb vpoker-deuces vpoker-card vpoker-nohome` plays it on a model of the console, with USB controls, in Deuces Wild with Five Hands, with a card, and with a card that hasn't the folder yet. `sim/test.sh` does the same in the simulator (docs/testing.md)
- docs/getting-started.md: installing the tools, and using the card
- docs/release-checklist.md: what to check before you tag a release

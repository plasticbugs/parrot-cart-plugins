# SG-1000 for Parrot Cart

A plugin for Parrot Cart, the ColecoVision SD cartridge. It plays Sega SG-1000 games with the console's own video chip drawing the picture, sprites and all. [CART-README.md](CART-README.md) has the controls and what goes on the card.

## How it works

`src/sg.c` is the machine: MAME 0.288's SG-1000, and its SC-3000 with the keyboard, on the kit's Z80 (`lib/z80`). An SG-1000 and a ColecoVision have the same video chip and the same sound chip, so the cart draws nothing. Each frame, `lib/tms9918`'s mirror sends the console what changed in the machine's video RAM and registers, and `lib/ay2sn` sends what the game last wrote to the sound chip.

The list for the console is made when the machine's picture ends. In tests with 68 games that moment gave the most pictures that match to the pixel.

## Building

```sh
cmake -B build -G Ninja -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build          # build/SG1000.CVP
```

## Testing

No games are in this repository. Bring your own.

```sh
test/run.sh             # the plugin on a model of the console, with test cartridges (test/carts), then in MAME
test/sg/carts.sh        # the machine against MAME's, with the test cartridges
test/sg/compare.sh flicky ~/games/flicky.sg -frames 3600 -script test/sg/play.txt
test/sg/all.sh ~/games  # that for every game in a folder
test/bench.sh ~/games/flicky.sg --lists 900 --from 2     # the time on the cart
```

`compare.sh` checks the Z80's registers, all its memory, the video chip's RAM, registers and status, and the sound chip's registers on every frame, each write to the sound chip with its time, and a picture every 30 frames. Differences from MAME that we know of:

- An SG-1000 port with nothing on it reads FF here and 0 in MAME. James Bond 007 reads one (D9) and keeps the value in RAM. The picture and sound are the same.
- Port C of the SC-3000's 8255 reads back what was written to it. MAME gives FF.
- Pause works when you press it. MAME's works when you let go.
- MAME 0.288 stops at some 8K files, taking them for a cartridge its SG-1000 doesn't have. `compare.sh` gives it those filled to 32K.

## Credits

- The Z80 is MAME 0.288's, by Juergen Buchmueller and Andrei I. Holub, BSD 3-Clause: <https://github.com/mamedev/mame>
- The SG-1000 and SC-3000 work as MAME 0.288's do (the MAME team, BSD 3-Clause): <https://github.com/mamedev/mame>
- The video chip and the sound on the console come from the Parrot Cart MSX plugin, MIT: <https://github.com/plasticbugs/parrot-plugin-msx>
- TinyUSB by Ha Thach, MIT: <https://github.com/hathach/tinyusb>
- OGX-Mini's Xbox pad drivers by wiredOpposite, OpenStickCommunity, Jason Skuby and Ryan Wendland, MIT: <https://github.com/wiredopposite/OGX-Mini>
- Parrot Cart plugin template and SDK, by the Parrot Cart contributors, MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- Raspberry Pi Pico SDK, BSD 3-Clause: <https://github.com/raspberrypi/pico-sdk>

Source: <https://github.com/plasticbugs/parrot-plugin-sg1000>

## License

MIT, with parts under BSD 3-Clause. [THIRD-PARTY.md](THIRD-PARTY.md) lists the parts that came from other projects.

SG-1000, SC-3000 and ColecoVision are trademarks of their owners. This plugin isn't made or approved by them.

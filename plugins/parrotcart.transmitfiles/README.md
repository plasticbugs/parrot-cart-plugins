# Transmit Files

Puts your own files on your SD card from a phone or a computer, over
Wi-Fi. The card stays in the cart, and there's nothing to install.

You need the Wi-Fi adapter: a Raspberry Pi Pico 2 W with Parrot Wi-Fi
0.3.0 or newer, plugged into a powered USB hub on the cart. Set it up once
with Online Updater.

## How to use it

1. Open Transmit Files. The TV shows a code to scan, an address and 4
   numbers.
2. Scan the code with your phone's camera. Or open the address in a
   browser and type the 4 numbers. The phone or computer has to be on the
   same Wi-Fi as the cart.
3. Pick your files on the page, as many as you like. On a computer you can
   also drop files and whole folders on it.
4. The page sorts them into the right folders. Change a folder if you want
   to, then press Send.
5. The TV and the page both say when it's done. Press RESET to go back to
   the menu and play.

## Good to know

- Files go to the folders your plugins use, such as .nes files in /NES.
  When more than one plugin opens a kind of file, the page asks you.
- Files that no plugin on your card opens are left out, unless you pick a
  folder for them.
- When a file is already on the card, the page asks: skip it, replace it,
  or keep both.
- If the Wi-Fi drops, the page tries again and goes on where it was. If the
  power goes off, or you close the page, the card keeps no half files.
- Save files on the card are left alone, and so is the cart's firmware.
  New firmware comes through Online Updater.
- Plugins (.CVP files) are checked before they go in the PLUGINS folder.
- An iPhone can send files, but not whole folders.
- Cards can be FAT32 or exFAT. A file can be up to 4 GB. For big files on
  a nearly full exFAT card, the free space has to be in one piece.
- Small files take a second or two. A long movie is faster with the card in
  a computer.
- A folder with thousands of files takes a few seconds more for each file.

## Is it safe?

- The page is only there while Transmit Files is open.
- The 4 numbers are new each time. After a few wrong tries they change,
  and then the page locks until you press fire on the cart.
- The page can add files. It can't read, change or delete what's on the
  card, except when you pick "Replace".
- Files go straight from your phone or computer to the cart. They aren't
  encrypted on the way, so use a network you trust.
- Your Wi-Fi password stays in the adapter.

## Controls

- 1: new numbers, or show the code again
- 0: back
- Fire: unlock the page after too many wrong tries
- RESET, or both fire buttons and \* held for 2 seconds: back to the menu

A USB keyboard's Enter and numbers work too.

## Credits

- Parrot Cart plugin template and SDK, by the Parrot Cart contributors,
  MIT: <https://github.com/plasticbugs/parrot-plugin-template>
- TinyUSB, by Ha Thach and contributors, MIT:
  <https://github.com/hathach/tinyusb>
- Raspberry Pi Pico SDK, BSD 3-Clause:
  <https://github.com/raspberrypi/pico-sdk>
- The QR code is from Online Updater, by the Parrot Cart contributors, MIT.

## License

MIT. See LICENSE. THIRD-PARTY.md lists the parts that came from other
projects.

## How it works

The adapter serves the page (Parrot Wi-Fi's `page/`, a copy is in
`test/wifi/model/page/`) and passes its requests on. This plugin decides
where a file may go and writes it.

- `src/card.c` reads the plugins on the card, for their folders and file
  types, and has the rules for names and folders.
- `src/recv.c` takes the files. Each one is written as "Transmit Files.part"
  beside its place, read back and checked, and only then gets its name.
  /PLUGINS/TRANSMIT.PART says which folder has the unfinished one, so the
  next start can clear it away.
- `src/main.c` is the TV's side.

## Building

```sh
cmake -B build -G Ninja -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

That makes `build/TRANSMIT.CVP`. Copy it to the PLUGINS folder on the SD
card.

## Testing

`test/run.sh transmit transmit-usb transmit-net` runs it on a model of the
console. `test/e2e/test.sh` sends files to it as a browser does, on a Mac:
odd names, wrong requests, broken connections, full cards, and the power
cut at every third write (`FULL=1`: at every one). With Google Chrome
installed it also tries the page itself. Everything stays on this
computer.

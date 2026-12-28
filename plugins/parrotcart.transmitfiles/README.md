# Transmit Files

Puts your own files on your SD card from a phone or a computer, over
Wi-Fi, and lets you tidy up the card. The card stays in the cart, and
there's nothing to install.

You need the Wi-Fi adapter: a Raspberry Pi Pico 2 W with Parrot Wi-Fi
0.4.0 or newer, plugged into a powered USB hub on the cart. Set it up once
with Online Updater. With 0.3.0 you can send files, but not see the card.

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

## Your SD card

The page's second tab shows what is on the card.

- Open folders and see how big files are and how much space is free.
- Tick files and folders to move, rename, delete or download them. Make
  new folders.
- Deleted files go to the Trash, and you can put them back. They take up
  space until you empty the Trash. Emptying it can't be undone.
- Download is good for keeping a copy of your saves. Several files come
  together in a zip file. Up to 200 MB at once.
- A lock means that something has to stay: the folders your plugins use,
  the cart's settings, FujiNet's settings, and Transmit Files itself.
- Did the power go off during a move? Open Transmit Files again before you
  do anything else with the card. It finishes the move, and no file is lost.

## Good to know

- Files go to the folders your plugins use, such as .nes files in /NES.
  When more than one plugin opens a kind of file, the page asks you.
- Files that no plugin on your card opens are left out, unless you pick a
  folder for them.
- When a file is already on the card, the page asks: skip it, replace it,
  or keep both.
- If the Wi-Fi drops, the page tries again and goes on where it was. If the
  power goes off, or you close the page, the card keeps no half files.
- Files you send never replace a save, and the cart's firmware is left
  alone. New firmware comes through Online Updater.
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
- Anyone who has the 4 numbers can see, download, change and delete files
  on the card while Transmit Files is open. Only share them with people
  you trust.
- Files go straight between your phone or computer and the cart. They
  aren't encrypted on the way, so use a network you trust.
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
- `src/files.c` answers the "Your SD card" tab. A move writes the new name
  and then takes the old one away, and never copies the file. A note in
  /PLUGINS/TRANSMIT.LOG goes first. After a power cut the file has its old
  name, its new one, or both, and the next start leaves one. The Trash is the
  folder ".Transmit Trash", which the menu and the plugins pass over.
- `src/main.c` is the TV's side.

The page asks in lines of text, with POST /api/ask. Every path and name is
checked here, whatever the page did.

| Question | Answer |
|---|---|
| `ls` folder, from, change | `ok`, change, where the next part starts (0: that was all), then a line for each thing: `d` or `f` (and `k`: it stays), size, name, place. A request that names a thing may send the name, a tab and that place back, and then a big folder isn't searched from its start |
| `space` | `ok`, bytes free, bytes in all |
| `count` folder | `ok`, files, folders, bytes, 1 if there is more |
| `mkdir` folder, name | `ok` |
| `rename` folder, name, new name | `ok` |
| `move` folder, name, new folder, `new` or `both` | `ok` |
| `trash` folder, name | `ok` |
| `back` folder in the Trash, name, `new` or `both` | `ok` |
| `empty` `start`, then `more` | `ok`, `more` or `done`, files so far |
| `gone` folder, name | `ok`: a file deleted for good, when the Trash has no room |
| `get` folder, name | `ok`, size, mark |
| `piece` folder, name, mark, from, length (POST /api/get) | the bytes |
| `tell` what, how many, `file`, `folder` or `thing`, then `told` | `ok`: what the TV says |
| `fresh` | `ok`, once the folders are read again |

Other answers: `no` and why, `there` (the name is taken), `gone`, `full`,
`card` (it didn't read or write), `wait` (a file is on its way), `again`
(it changed meanwhile).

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
cut at every third write (`FULL=1`: at every one). For a move, a rename, a
delete and the rest of the SD card's tab it is cut at every write, always.
The start after a cut is cut at each of its writes too, and macOS's own disk
check looks at the SD card each time. `CUTFS=exfat CUTS="move back"` runs a
part of these, and `JOBS=4` sets how many go side by side. With Google Chrome
installed it also tries the page itself. Everything stays on this
computer.

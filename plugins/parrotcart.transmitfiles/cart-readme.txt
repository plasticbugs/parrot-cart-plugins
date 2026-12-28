TRANSMIT FILES

Puts your own files on your SD
card from a phone or a
computer, over Wi-Fi, and lets
you tidy up the card. The card
stays in the cart, and there's
nothing to install.

You need the Wi-Fi adapter: a
Raspberry Pi Pico 2 W with
Parrot Wi-Fi 0.4.0 or newer,
plugged into a powered USB hub
on the cart. Set it up once
with Online Updater. With
0.3.0 you can send files, but
not see the card.

HOW TO USE IT

1. Open Transmit Files. The TV
   shows a code to scan, an
   address and 4 numbers.
2. Scan the code with your
   phone's camera. Or open the
   address in a browser and
   type the 4 numbers. The
   phone or computer has to be
   on the same Wi-Fi as the
   cart.
3. Pick your files on the
   page, as many as you like.
   On a computer you can also
   drop files and whole
   folders on it.
4. The page sorts them into
   the right folders. Change a
   folder if you want to, then
   press Send.
5. The TV and the page both
   say when it's done. Press
   RESET to go back to the
   menu and play.

YOUR SD CARD

The page's second tab shows
what is on the card.

- Open folders and see how big
  files are and how much space
  is free.
- Tick files and folders to
  move, rename, delete or
  download them. Make new
  folders.
- Deleted files go to the
  Trash, and you can put them
  back. They take up space
  until you empty the Trash.
  Emptying it can't be undone.
- Download is good for keeping
  a copy of your saves.
  Several files come together
  in a zip file. Up to 200 MB
  at once.
- A lock means that something
  has to stay: the folders
  your plugins use, the cart's
  settings, FujiNet's
  settings, and Transmit Files
  itself.
- Did the power go off during
  a move? Open Transmit Files
  again before you do anything
  else with the card. It
  finishes the move, and no
  file is lost.

GOOD TO KNOW

- Files go to the folders your
  plugins use, such as .nes
  files in /NES. When more
  than one plugin opens a kind
  of file, the page asks you.
- Files that no plugin on your
  card opens are left out,
  unless you pick a folder for
  them.
- When a file is already on
  the card, the page asks:
  skip it, replace it, or keep
  both.
- If the Wi-Fi drops, the page
  tries again and goes on
  where it was. If the power
  goes off, or you close the
  page, the card keeps no half
  files.
- Files you send never replace
  a save, and the cart's
  firmware is left alone. New
  firmware comes through
  Online Updater.
- Plugins (.CVP files) are
  checked before they go in
  the PLUGINS folder.
- An iPhone can send files,
  but not whole folders.
- Cards can be FAT32 or exFAT.
  A file can be up to 4 GB.
  For big files on a nearly
  full exFAT card, the free
  space has to be in one
  piece.
- Small files take a second or
  two. A long movie is faster
  with the card in a computer.
- A folder with thousands of
  files takes a few seconds
  more for each file.

IS IT SAFE?

- The page is only there while
  Transmit Files is open.
- The 4 numbers are new each
  time. After a few wrong
  tries they change, and then
  the page locks until you
  press fire on the cart.
- Anyone who has the 4 numbers
  can see, download, change
  and delete files on the card
  while Transmit Files is
  open. Only share them with
  people you trust.
- Files go straight between
  your phone or computer and
  the cart. They aren't
  encrypted on the way, so use
  a network you trust.
- Your Wi-Fi password stays in
  the adapter.

CONTROLS

- 1: new numbers, or show the
  code again
- 0: back
- Fire: unlock the page after
  too many wrong tries
- RESET, or both fire buttons
  and * held for 2 seconds:
  back to the menu

A USB keyboard's Enter and
numbers work too.

CREDITS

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
- The QR code is from Online
  Updater, by the Parrot Cart
  contributors, MIT.

MIT.

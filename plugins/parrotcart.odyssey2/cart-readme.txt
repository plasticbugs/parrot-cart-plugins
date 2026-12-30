ODYSSEY 2

Plays Magnavox Odyssey 2 and
Philips Videopac games on the
ColecoVision.

CONTROLS

- Stick and either fire
  button: the joystick. Until
  controller 2 is used, both
  of the Odyssey 2's joysticks
  follow controller 1. After
  that, controller 1 is the
  left joystick and controller
  2 the right one.
- Keypad 0 to 9: the keys 0 to
  9
- Keypad #: ENTER
- Keypad *: the Odyssey 2's
  keyboard, at the bottom of
  the screen. Move with the
  stick and press a key with a
  fire button. RESET starts
  the game again, STICKS swaps
  the joysticks, SPR turns the
  console's sprites on and
  off, and DONE or * puts the
  keyboard away.
- A USB keyboard: the Odyssey
  2's keyboard. The arrow keys
  are the joystick and
  Backspace is CLEAR.
- A USB game pad works like
  controller 1. The d-pad is
  the stick, B and A are the
  fire buttons, X and Y are
  the keypad's * and #, and +
  shows the keyboard.
- A second USB pad is
  controller 2, with any face
  button as fire.
- RESET, or both fire buttons
  and * held for 2 seconds
  (Select and Start on a USB
  pad): back to the cart's
  menu

WHAT IT NEEDS

- The BIOS, o2rom.bin (1K), in
  the card's /BIOS or
  /Odyssey2 folder. Any name
  works, and so does MAME's
  odyssey2.zip in either
  folder. The French C52 BIOS
  works too.
- Games are .bin files. Put
  them in /Odyssey2 or any
  folder, and press A on one
  in the menu.
- For the games that talk, The
  Voice's speech ROMs: MAME's
  o2_voice.zip in /BIOS, as it
  is. Its files work without
  the zip too:
  sp0256b-019.bin,
  spr128-003.bin and
  spr128-004.bin (only Sid the
  Spellbinder! needs the last
  one). Without them, the
  games play with no speech.
- For game pads and a
  keyboard, you need a powered
  USB hub between them and the
  cart, because the cart can't
  power them.

THE PICTURE

- The Odyssey 2's four sprites
  are the ColecoVision's own
  sprites, so they keep their
  colors over a busy
  background. Characters that
  would lose a color, such as
  a player standing on a line,
  become sprites too when
  there's room.
- The ColecoVision shows four
  sprites on a line. When a
  game needs more, the extra
  ones are drawn into the
  background, where 8 pixels
  in a row can only have two
  colors.
- SPR OFF on the on-screen
  keyboard draws everything
  into the background, as
  versions before 0.1.5 did.

THE VOICE

With its ROMs on the card, The
Voice is always plugged in.
Nine games use it: Type &
Tell!, K.C.'s Krazy Chase!,
Smithereens!, Sid the
Spellbinder!, Nimble Numbers
Ned!, Attack of the Timelord!,
P.T. Barnum's Acrobats!,
Killer Bees! and Turtles! The
games that don't talk play as
they do without it. While a
game talks, its other sounds
are at half volume, so the
words are clear.

WHAT'S MISSING

- Videopac+ (G7400) games,
  which need the G7400's BIOS
  and chips.
- The picture is 192 lines
  high, so 48 of the Odyssey
  2's 240 lines are merged
  with their neighbours.

CREDITS

- O2EM, by Daniel Boris, Andre
  de la Rocha and Arlindo M.
  de Oliveira, and O2EM 2, by
  LABBE Corentin, Clarified
  Artistic License:
  https://sourceforge.net/proj
  ects/o2em/
- pico-pacPlus, the RP2350
  port of O2EM 2 that this
  copy comes from (changes
  listed in
  vendor/o2em/VENDORED.md):
  https://github.com/PicoPlus-
  devel/pico-pacPlus
- The 8244's sound follows
  MAME's i8244, by Wilbert Pol
  and hap, BSD 3-Clause:
  https://github.com/mamedev/m
  ame
- The Voice is MAME's, by
  Fabio Priuli, and its SP0256
  speech chip is by Joseph
  Zbiciak and Tim Lindner, BSD
  3-Clause:
  https://github.com/mamedev/m
  ame
- Parrot Cart plugin template
  and SDK, by the Parrot Cart
  contributors, MIT:
  https://github.com/plasticbu
  gs/parrot-plugin-template
- TinyUSB, by Ha Thach and
  contributors, MIT:
  https://github.com/hathach/t
  inyusb
- OGX-Mini's Xbox pad drivers,
  by wiredOpposite,
  OpenStickCommunity, Jason
  Skuby and Ryan Wendland,
  MIT:
  https://github.com/wiredoppo
  site/OGX-Mini
- Raspberry Pi Pico SDK, BSD
  3-Clause:
  https://github.com/raspberry
  pi/pico-sdk

Source:
https://github.com/plasticbugs
/parrot-plugin-odyssey2

Odyssey 2 and Videopac are
trademarks of their owners.
This plugin isn't made or
approved by them.

LICENSE

The plugin's own code is MIT
(LICENSE). O2EM's core in
vendor/o2em keeps the
Clarified Artistic License
(vendor/o2em/LICENSE.TXT), and
src/o2snd.c, src/o2voice.c and
lib/sp0256 are BSD 3-Clause,
as MAME is. THIRD-PARTY.md
lists every part that came
from another project.

BUILDING

cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-s
ninja -C build

That makes build/ODYSSEY2.CVP.
Copy it into the card's
/PLUGINS folder.

TESTING

test/run.sh odyssey2
odyssey2-nobios runs it on a
model of the console. The game
tests need your own BIOS and a
game, which never go in this
repository:

O2_BIOS=~/o2/o2rom.bin \
O2_GAME=~/o2/Munchkin.bin \
test/run.sh odyssey2-game

odyssey2-voice is the same for
a game that talks, with
O2_VOICE naming your
o2_voice.zip and O2_VOICE_GAME
the game.
test/voice/compare.sh plays a
talking game in MAME and here
with the same keys, and
compares what it writes to The
Voice and the speech, sample
by sample.

test/bench.sh BIOS GAME counts
how long each list's work
takes on the cart's CPU
(docs/testing.md, "Fast enough
on the cart").

To play it in the simulator's
window, with a folder as the
card:

sim/run.sh src --card ~/o2card
  --vendor '../vendor/o2em/*.c
  --include ../vendor/o2em \
  --define __O2EM_PICO__ \
  --define PICO_RP2350=1 \
  --src '../lib/arcade/arc*.c'
  --src ../lib/scalen/scalen.c
  --src ../lib/sp0256/sp0256.c

- docs/getting-started.md:
  installing the tools, and
  using the card
- docs/simulator.md: the
  simulator
- docs/release-checklist.md:
  what to check before you tag
  a release

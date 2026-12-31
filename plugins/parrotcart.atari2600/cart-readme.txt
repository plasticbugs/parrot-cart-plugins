ATARI 2600

Plays Atari 2600 games on the
ColecoVision. Start the plugin
to pick a game from a list
with pictures, or press A on
an .a26 or .bin file in the
cart's menu.

PICKING A GAME

Put your games in /Atari 2600,
in folders if you like. They
come up as one list. Rest on a
game for half a second and it
plays in its picture's place,
without sound, until you move
on.

The cart makes the pictures
itself. The first time you
rest on a game it keeps a good
one. When you leave the list
alone it makes the others too,
one every 25 seconds, while
the game you see stands still
for a moment. After three
minutes it makes five at a
time.

- Stick: move. In the list,
  left and right turn a page.
  Fire: play.
- Keypad 1: the view. A list
  with a picture, one big
  picture, or six small ones.
- Keypad 2: make the game a
  favorite. 3: show all games,
  favorites, or the ones
  you've played.
- Keypad 4 or #: the next
  letter. *: the letter
  before.
- Keypad 0: make a new
  picture.
- A USB pad: A or B plays, Y
  is the view, X a favorite, L
  and R change the letter, ZL
  and ZR turn a page, - picks
  which games show.
- A USB keyboard: the arrows,
  Enter plays, Tab is the
  view, a letter goes to that
  letter.

CONTROLS IN A GAME

- Stick and either fire
  button: the 2600 joystick.
- Keypad 1 or #: Reset, which
  starts a game. 2 or *:
  Select.
- Keypad 0, or a pad's Capture
  button: use what's on the
  screen as the game's picture
  in the list.
- Keypad 3: the colors. Auto
  is best for most games. If
  something is still hard to
  see, the next two shift
  every color a little and
  make the lighter grays
  white. The fourth is for a
  PAL or NTSC game whose
  colors look wrong: it uses
  the other kind's. The cart
  remembers it for each game.
- Keypad 3 held for a second,
  or a pad's Home button: back
  to the list of games.
- Keypad 4: color or black and
  white. 5 and 6: the left and
  right difficulty switches.
  Both start at B.
- Keypad 7: what's plugged in.
  It goes through auto,
  joystick, paddles, keypads
  and driving. Auto picks by
  what the game reads. On
  keypads, hold 7 for a second
  to go on.
- Keypad 8: turn the 2600 off
  and on. A 32 in 1 cart goes
  to its next game.
- Keypad 9: show flickering
  sprites as they are, or hold
  them still.
- Controller 2, or a second
  USB pad: player 2.
- Paddles: a USB mouse is the
  best way to turn one. Its
  left or right button is
  fire, and the wheel's button
  (or M on a keyboard) changes
  the speed. The stick and a
  pad's left stick turn it
  too. Player 2 has the second
  paddle. The third and fourth
  stay still.
- Real Atari paddles don't
  work in the console's
  controller ports. The ports
  only see switches that are
  on or off, and a paddle's
  knob isn't one. Use a mouse,
  the roller, Atari's driving
  controller, a pad's left
  stick or the ColecoVision's
  stick.
- The Super Action
  Controller's roller turns
  the paddle too, and steers
  games made for the driving
  controller, such as Indy
  500. Hold one of its two
  lower buttons for half a
  second to change the
  roller's speed. The steering
  wheel should work too, but
  we haven't tried it.
- Atari's driving controller
  works as a paddle, and
  steers Indy 500. Plug it in
  and give the knob a quick
  turn, all the way around, so
  the cart knows what it is.
  One more turn takes the
  paddle about three quarters
  of its way. Another one in
  port 2 is the second paddle.
  This is new and we haven't
  tried it with a real one
  yet, so tell us how it
  feels.
- While the driving controller
  is in port 1, a ColecoVision
  controller in port 2 has the
  keys: 1 is Reset. With both
  on a Y adapter, the keypad
  may not work. To change the
  knob's speed, press M on a
  USB keyboard or press a
  pad's stick in.
- Games for the 2600's keypads
  use the console's keypad.
  Then the left fire button is
  Reset, the right one is
  Select, and up on the stick
  goes back to a joystick. Key
  7 is the game's too, until
  you've used it to change
  what's plugged in. After
  that, a short press is the
  game's and holding it for a
  second goes on.
- A USB pad: the d-pad or left
  stick is the stick, any face
  button is fire, + is Reset
  and - is Select.
- RESET, or both fire buttons
  and * held for 2 seconds:
  back to the cart's menu.

The picture keeps the shape it
has on a TV, with a thin black
border at each side.

WHAT IT NEEDS

- Games as .a26 or .bin files
  of up to 256 KB, anywhere on
  the card. The list shows the
  ones in /Atari 2600, and
  .zip files there with one
  game in each, up to 1 MB.
- The list keeps its pictures
  and favorites in /Atari
  2600/.browser. Each file of
  32 pictures takes 377 KB. If
  you delete the folder, the
  cart makes the pictures
  again.
- For full names, years and
  makers in the list, put
  TITLES.DAT in /Atari 2600.
  It's on this plugin's
  release page, next to the
  plugin:
  https://github.com/plasticbu
  gs/parrot-plugin-atari2600/r
  eleases. Without it the list
  shows the files' names.
- For game pads and a mouse, a
  powered USB hub between them
  and the cart.

HOW IT DIFFERS FROM A REAL
2600

- The picture comes up to 60
  times a second, or 30 in
  games that leave no time for
  more. The game itself runs
  at full speed.
- The 2600's 128 colors become
  the ColecoVision's 15, two
  in each row of 8 pixels.
  When two big areas would get
  the same one, the plugin
  gives one of them another
  color. Very dark colors can
  come out black.
- Many games draw their
  sprites in turns, so they
  flicker, as on a real 2600.
  In games that run at 30
  pictures a second the plugin
  holds them still, since the
  flicker would be slow there.
- PAL games run at their own
  50 frames a second, in PAL
  colors. Games with more than
  192 lines lose plain lines
  at the edges first, then
  pairs of lines that look
  alike are joined.
- The two voices play as the
  console's three tones and
  noise. Sampled speech
  doesn't play.
- Games that need the ARM chip
  in a modern cart (DPC+, CDF
  and others) don't run. The
  list says "Can't run".

When you go back to the menu,
its bottom line shows how the
game ran, for example 2600
30/s 0L 10.1ms 100%: pictures
a second, lists the console
had to run twice, the time a
frame took, and the game's
speed.

CREDITS

- The TIA's drawing follows
  6502.ts by Christian
  Speckner and contributors,
  MIT:
  https://github.com/6502ts/65
  02.ts
- The carts follow MAME's, by
  Fabio Priuli and Cowering,
  and the colors MAME's TIA,
  by Wilbert Pol and Stefan
  Jokisch, BSD 3-Clause:
  https://github.com/mamedev/m
  ame
- TITLES.DAT comes from MAME's
  software list for the 2600,
  CC0 1.0:
  https://github.com/mamedev/m
  ame
- Parrot Cart plugin template,
  SDK and lib/, by the Parrot
  Cart contributors, MIT:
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

Atari 2600 is a trademark of
its owner. This plugin isn't
made or approved by them.

LICENSE

BSD-3-Clause. See LICENSE, and
src/LICENSE-MAME and
src/LICENSE-6502TS for the
parts from those projects.
THIRD-PARTY.md lists the parts
that came from other projects.

BUILDING

To build build/A2600.CVP:

cmake -B build -G Ninja \
  -DPICO_SDK_PATH=$HOME/pico-s
ninja -C build

- docs/getting-started.md:
  installing the tools, and
  using the card
- docs/testing.md: test/run.sh
  a2600 a2600-game a2600-types
  a2600-drive a2600-list
  a2600-open a2600-core tries
  it on a model of the
  console, with a small
  program of our own
- docs/simulator.md:
  sim/run.sh src plays it in a
  window
- docs/BENCH.md: how fast it
  is, and how to measure it
- tools/titles.py: makes
  TITLES.DAT from MAME's
  software list
- tools/stills/stills.sh:
  makes a picture of each of
  your own games on a computer

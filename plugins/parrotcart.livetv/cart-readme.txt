LIVE TV

Plays a web page's video on
your ColecoVision. An app
called PTV runs on a Mac or a
Windows PC, turns the video
into pictures and sound the
ColecoVision can show, and
sends them to the cart over
Wi-Fi.

This is an early version. An
earlier build played well on a
real ColecoVision. This one
and its guide have only been
tried on a computer so far.

WHAT YOU NEED

- PTV on a Mac or a Windows
  PC. Live TV does nothing
  without it:
  https://github.com/plasticbu
  gs/parrot-cart-ptv
- A Raspberry Pi Pico 2 W with
  Parrot Wi-Fi. This is the
  Wi-Fi adapter
- A powered USB hub between
  the cart and the Pico
- The computer and the Pico on
  the same home network

SET IT UP

1. Get PTV and start it on
   your computer.
2. Plug the Pico 2 W into the
   hub. Open Online Updater on
   the cart. It puts Parrot
   Wi-Fi on the Pico and
   connects it to your Wi-Fi.
   You only do this once.
3. In PTV, open a page with a
   video and press Send to
   ColecoVision.
4. Press Save PARROTTV.PTV and
   put the file on your SD
   card, in a folder called
   Live TV. You only do this
   once too, unless your
   computer's address changes.
5. Open PARROTTV.PTV on the
   cart. The video starts
   after a second or two.

CONTROLS

- Up and down: the next
  channel and the one before
- Left: the next color setting
- Right: the next picture size
- Numbers: go to that channel
- #: open the guide, and close
  it again
- RESET, or both fire buttons
  and * held for 2 seconds:
  back to the menu

In the guide:

- Up and down: pick a channel
- Left and right: turn the
  page
- Either fire button: watch it

The fire buttons do the same
thing here, so the fire button
choice in the cart's Settings
changes nothing. They do
nothing while a channel plays.

On a USB pad, the d-pad is the
stick, A or B is fire, X or Y
opens the guide, and Select
and Start held for 2 seconds
go back to the menu.

PTV decides what the channels
are. PTV's page says how to
choose them.

GOOD TO KNOW

- Don't share your .PTV file.
  It has a code in it, and
  anyone on your network who
  has the code can watch what
  you send. PTV can make a new
  code.
- The video isn't encrypted on
  its way to the cart, so use
  a network you trust.
- The cart keeps up to 10
  seconds of video ready. If
  the computer stops sending,
  that plays first. Then you
  see a message, and the cart
  keeps trying until the
  computer is back.
- If the sound or picture
  stops now and then, pick a
  smaller picture, or move the
  Pico closer to your router.
- Copy protected video can't
  be sent.
- On a Collectorvision
  Phoenix, RESET may freeze
  the picture. Press it again,
  or hold both fire buttons
  and * for 2 seconds.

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

LICENSE

MIT.

Source:
https://github.com/plasticbugs
/parrot-plugin-livetv

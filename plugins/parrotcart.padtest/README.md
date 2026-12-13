# Pad Test

This plugin shows on the TV what the cart sees of a USB game pad. Use it when a pad doesn't work right in a game. It doesn't open any files.

## Setup

Copy `PADTEST.CVP` into the `/PLUGINS` folder on the card. Start Pad Test from the Plugins page in the menu.

The cart can't power a pad. Plug the pad into a USB-C hub with its charger plugged in, or into a powered USB-A hub on an adapter. Then plug the hub into the cart. A pad with its own battery still needs the hub.

Pad Test 0.18 is the same test built with an older version of the USB code, TinyUSB 0.18. It's there to compare the two.

## Controls

Plug a pad in and press its buttons. Keys 1 and 2 on the ColecoVision keypad choose how the cart asks a pad for its reports (see below). Press RESET on the console to go back to the menu, or hold both fire buttons and \* for 2 seconds (Select and Start on a USB pad).

## What the screen shows

- The top line shows how long the cart spends on USB interrupts: microseconds in each millisecond on average, and the longest one (M). It also counts the seconds since the test started.
- The next line counts plugs and unplugs.
- Below that is the newest USB device and its ID. Under it are its interfaces: number, then class, subclass and protocol in hex, then its endpoints. These show even when nothing reads the device.
- HUB is the hub port of pad 1, as the cart last read it. L counts the ports the cart gave up on, because the hub turned them off three times in 10 seconds with no report in between. Unplug the pad, or press 1 or 2, to try again.
- P1 is pad 1. It says SWITCH, SW2 (the Switch 2 Pro Controller), HID, X360 (an Xbox 360 pad, or a Logitech pad in X mode), X360W (a pad on the Xbox 360 wireless receiver), XONE (Xbox One or Series) or XBOX (the original Xbox). It turns green once a report from the pad has been read. A Switch pad says READY once it's set up. Its lights show its slot: one light for pad 1, two for pad 2.
- A Switch 2 Pro Controller shows the step its setup is on. T counts the tries since it last worked, and R the times it started over. Its next lines count its reports (09) and the replies to the setup (RE), and show the player light (L). If a reply never came, NR counts those and names the step. After 3 tries in a row with no reports, it says GAVE UP. Unplug it and plug it in again to try once more.
- A pad that the cart's firmware knows from its pad table shows T: and the table's name for it, such as T:SWITCH 2 PRO. That means the firmware's list read it, not a driver built into Pad Test. It shows the step its setup is on (S1, S2 and so on), then RUN, or X if it gave up. Its next lines show the table's revision (T), the reports read (OK) and the setup's replies (RE), then the setup's steps the same way as a Switch 2 Pro Controller.
- Some pads send nothing until you press something. Until then the pad reads as at rest.
- RPT shows how many reports a second come from the pad.
- Next is the pad's last report, in hex.
- BTN shows the buttons you're pressing, or the sticks. On a Switch 2 Pro Controller it also shows C, GL and GR. Games don't use those three.
- The next seven lines follow the USB transfers that bring pad 1's reports, to show where they stop. MODE is how the cart asks for them. EPX is the usual way: the cart asks the pad as often as the pad says it wants. SLOT lets the USB controller ask by itself, the way the cart did before Pad Test 0.1.10. It's there to compare, and some pads stop working with it. Key 1 picks SLOT and key 2 picks EPX. Either key unplugs the pads and plugs them back in from the cart's side, so the new way takes effect.
- P2 is pad 2, in one line. With no second pad, it shows the pad table the firmware passed on, as PAD TABLE and its revision. Firmware older than 1.17 has none, and then it says NO PAD TABLE.
- The last four lines are a log of what happened, with times.

## Pads it reads

- The Nintendo Switch Pro Controller, and 8BitDo pads in Switch mode.
- The Nintendo Switch 2 Pro Controller, with a USB cable.
- Plain HID pads, such as 8BitDo pads in D-input mode, the DualShock 4, and Logitech pads in D mode.
- Xbox 360 pads with a cable, and the Xbox 360 wireless receiver with up to four pads on it (the cart reads two).
- Xbox One and Series pads with a cable.
- Original Xbox pads, on a USB adapter.
- Logitech F310, F510 and F710 pads in X mode.
- Any pad in the firmware's pad table, from firmware 1.17 on. The table is read first.

## Credits

- TinyUSB by Ha Thach, under the MIT license. The source is at https://github.com/hathach/tinyusb
- The Xbox pad code is based on OGX-Mini's, under the MIT license: Copyright (c) 2024 wiredOpposite, (c) 2024 OpenStickCommunity, (c) 2021 Jason Skuby, (c) 2020 Ryan Wendland. The source is at https://github.com/wiredopposite/OGX-Mini
- The Switch 2 Pro Controller's setup commands and report layout come from SDL's Switch 2 driver, under the zlib license: Copyright (C) 1997-2026 Sam Lantinga, with code and logic by Valve Corporation. The source is at https://github.com/libsdl-org/SDL
- The plugin itself is by Parrot Cart.

## Build it yourself

You need the Raspberry Pi Pico SDK 2.1.1, an Arm GNU toolchain, CMake,
Ninja, Python 3, sjasmplus and picotool. Releases are built with the Arm
GNU Toolchain 9-2019-q4 (GCC 9.2.1) and picotool 2.3.1. With those you get
the same file, byte for byte.

```sh
cmake -B build -G Ninja -DPICO_SDK_PATH=$HOME/pico-sdk
ninja -C build
```

This makes `build/PADTEST.CVP`. Copy it into the `/PLUGINS` folder on the card.

On Ubuntu, `tools/ci/setup.sh` installs the same tools that GitHub uses to
build each release.

`CART-README.md` is the text the cart shows on the plugin's page. It is
the start of this README.

## License

The plugin is under the MIT license (`LICENSE`). `THIRD-PARTY.md` lists
the parts that came from elsewhere, and their licenses.

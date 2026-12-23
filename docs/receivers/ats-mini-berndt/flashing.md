# Install the Firmware

You install Berndt's firmware from a web page, over the USB cable. It takes about two minutes, fits every ATS Mini, and the same steps update an older build.

::: tip Open the Web Flasher
**[ats-mini-berndt-web-flasher.netlify.app](https://ats-mini-berndt-web-flasher.netlify.app/)** gets the right file, checks it and writes it to the radio. Berndt links to it.

You need Chrome or Edge on a computer, or [Chrome on an Android phone](#android), and a USB cable that carries **data**.
:::

## Step by step {#berndt-flasher}

::: warning Every install resets your memories and settings
**First install:** make the copy in step 4, so that you can go back. **Update of a Berndt build:** first [export your lists and copy them off the radio](./quick-start.md#backup).
:::

1. Open the [Web Flasher](https://ats-mini-berndt-web-flasher.netlify.app/). The normal build is selected. Wait for **File verified** and click **Continue**.
2. Connect the radio and switch it on, without touching the knob.
3. Click **Connect** and choose the radio's port, often called **USB JTAG/serial debug unit**. The radio's screen goes dark. That is normal.
4. Click **Keep a copy of your radio first** and wait for both downloads. [What to do with them](#backup-original).
5. Click **Install**, tick the box and click **Install now**. Leave **Clean install** off. Do not touch the cable until you see **Done!**
6. Switch the radio off and on again.

No port in the list? Close [Radio Control](/radio-control/using) and any terminal program, because only one program can use the radio. Then see [If the install fails](#no-buttons).

## Check the result {#check}

Tune FM above 107.00 MHz. In the empty corner where the scale ends, the radio prints the date of the build: **Nov 19 2026**. The same happens at the low end of the AM range:

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/ssb-etm.png"
  alt="The radio on 146.220 kHz. At the bottom left, beside the start of the scale, stands hjberndt.de, Nov 19 2026"
  caption="At 146 kHz the date stands at the bottom left."
/>

Then set up the radio with [Your First Hour](./everyday-use.md), or [restore your lists](./quick-start.md#restore).

Old memories or settings are back by themselves? Then a `mem.txt`, `user.txt` or `setting.txt` is still on the drive. The radio reads them at every start.

## From an Android phone {#android}

Connect the radio to the phone with a USB-C cable or an OTG adapter and switch it on. Open the [Web Flasher](https://ats-mini-berndt-web-flasher.netlify.app/) in Chrome and follow [the same steps](#berndt-flasher). When you tap **Connect**, choose the radio and allow access. An iPhone or iPad cannot do this.

For places without internet, the makers of the Web Flasher also offer an [Android app](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#android-app) that contains the firmware.

## Which build? {#builds}

| Build                 | Choose it when                                                                                                                                                                | In the Web Flasher                                   |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Without Bluetooth** | Normally. November 2026, the build this handbook describes                                                                                                                    | Already selected                                     |
| With Bluetooth        | You want [wireless control](./remote-control.md#ble). Experimental, without the picture decoders                                                                              | Flip the switch                                      |
| Previous              | The current one misbehaves on your radio. February 2026, `targetSEEK.zip` from Berndt's [download page](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download) | Click **Use my own file instead** and choose the ZIP |

With the Bluetooth build the flasher also puts two empty files, `ble` and `noserial`, on the radio's drive. If it reports that it could not, [create them yourself](./files.md#flag-files).

## What an install deletes {#what-changes}

| Action                                          | Memories and settings | Files on the drive |
| ----------------------------------------------- | --------------------- | ------------------ |
| Normal install                                  | Reset                 | Normally kept      |
| **Clean install**                               | Reset                 | Deleted            |
| [Formatting the drive](./files.md#drive-format) | Should survive        | Deleted            |

Coming from another firmware, expect to lose the files too. Choose **Clean install**, under **Advanced** in step 3 of the flasher, only if the radio behaves strangely after a normal one, and [copy your files](./quick-start.md#backup) first.

## If the install fails {#no-buttons}

- **The radio is not in the list.** Switch it on after you plug in the cable. Try another cable: many only charge. Try another USB port, directly on the computer.
- **It stops half way, or the radio stays dark.** Unplug it, plug it in, switch it on and install again. A broken install is almost always repaired by a complete one.
- **The radio behaves strangely afterwards.** Do a [clean install](#what-changes).
- **Anything else:** the flasher's own [troubleshooting](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#troubleshooting) and [recovery](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#recovery) pages.

## Save the original firmware {#backup-original}

Save the **whole chip**, from your own radio. Some radios have trouble with their display under another firmware, and then this file is the way back.

**Keep a copy of your radio first** in the Web Flasher gives you a `.bin` and a small `.sha256` file. Keep the two together, and a second copy somewhere else. They also contain your files, so do not share them. The `.bin` must be as large as the chip: 4, 8 or 16 MB.

The flasher still marks this function as experimental. The more reliable way is a [copy on the command line](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#cli-backup), explained there for Windows, macOS and Linux.

## Go back {#going-back}

1. In the Web Flasher click **Restore a backup**, connect the radio, and choose the `.bin` and its `.sha256` together. Use only a backup from this same radio.
2. Confirm, click **Restore now** and wait for **Backup restored**.
3. Switch the radio off and on.

This brings back the firmware, settings, memories and files as they were on that day. Everything newer is lost.

## Other tools {#esptool-js}

You need these only for a firmware file that the Web Flasher refuses. In Espressif's [ESP Tool](https://espressif.github.io/esptool-js/) or the [WebSerial ESP Tool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/), which Berndt uses himself, connect, choose the unpacked `.bin`, set the address to **`0x0`** and click **Program**. The ESP Tool suggests `0x1000`, which is wrong for this firmware. Switch the radio off and on at the end.

Not sure that this is the firmware you want? [Compare it with five others](./other-firmware.md).

## Sources {#sources}

- [ATS Mini Berndt Web Flasher, documentation](https://ats-mini-berndt-web-flasher.netlify.app/documentation/)
- H. J. Berndt, development log: [download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download) and [notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis)

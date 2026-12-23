# First Start and Backup

The radio has a small USB drive inside. Through it you save your memories, station names and settings to a computer, and bring them back after an update.

## Two ways to switch on {#first}

- **Normally.** The radio plays. At every normal start it also reads the import files it finds on its drive, such as `mem.txt`, and applies them again.
- **In drive mode**, with the knob held down. The radio does not play. A computer sees it as a USB stick.

## Open the drive {#usb-drive}

1. Switch the radio off.
2. Hold the knob down and switch the radio on. The drive symbol appears.
3. Connect a USB **data** cable to the computer. A phone or tablet works with a USB-C to USB-C cable.
4. Look for a new drive of about 1.3 MB, often called **NO NAME**. If none appears, unplug the cable and plug it in again.
5. Copy files to or from the top level of the drive.
6. Eject the drive, then switch the radio off and on without touching the knob.
7. [Check on the radio](./files.md#drive-check) that a copied file has arrived. It can look right on the computer and still be damaged for the radio.

![The radio's screen in drive mode: a blue USB stick and the words Mini Radio Flash Drive](./img/miniv3flashsplash.png)

_Drive mode. Image: H. J. Berndt._

::: warning Always eject
The drive is the radio's own flash memory, good for about 100,000 writes. Eject after every change, and do not use it as everyday storage. If a file does not fit, the drive may be [full of hidden files](./files.md#drive-full).
:::

## Export from the radio {#export}

The radio does not keep the files on the drive up to date. It writes one only when you ask, so do this first when you want a backup. It works in normal use, not in drive mode.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/sm-1.png', alt: 'The SoftMute setting at 01', do: 'Menu, SoftMute: not 0', text: 'Any other number will do. If it is 0, choose 1 and click.' },
    { src: '/receivers/ats-mini-berndt/screens/bl-51.png', alt: 'The Backlight setting at 51. Around the number stands SoftMute, Freeze, memo.txt', do: 'Menu, Backlight: 51, click', text: 'The radio prints what this number does: with Freeze it writes memo.txt.' },
  ]"
/>

3. Hold the knob and let go as soon as **Freeze** appears, after about three seconds. If you hold on for half a second longer, the word disappears and nothing is written: try again.
4. Repeat with the other numbers you need, then set **Backlight** back to 90 or your usual value.

| Backlight | What it saves              | File the radio writes | File it reads at start |
| --------- | -------------------------- | --------------------- | ---------------------- |
| 51        | Memories                   | `memo.txt`            | `mem.txt`              |
| 52        | The built-in station names | `stations.txt`        | `user.txt`             |
| 53        | The last scan              | `etm.txt`             | none                   |
| 54        | Settings                   | `settings.txt`        | `setting.txt`          |

::: warning No file on the drive?
With **SoftMute 0** the radio only shows the file on its screen and does not write it. Tuning in FM or AM sets SoftMute to 5 by itself, so this happens only after you chose 0. Number 53 needs a scan since the last switch-on.
:::

## Make a backup {#backup}

1. [Export](#export) 51 and 54.
2. [Open the drive](#usb-drive) and copy everything on it to a folder with today's date.
3. Open `memo.txt` and check that your newest station is in it.
4. If you use your own station list, check that `user.txt` is in the folder. Do not rely on `stations.txt`: it always holds the built-in names, never yours.

Lost your memories in an update? Do not export now. It would replace a good `memo.txt` with an empty one. Copy the drive as it is, then [restore](#restore).

Before you change the firmware, also [save the whole chip](./flashing.md#backup-original).

With a copy of this project on your computer, a script does the copying and keeps dated snapshots. Use the name your drive shows:

```sh
vp run backup -- "/Volumes/NO NAME"
```

There, [Radio Control](/radio-control/using) can also read memories, station names and settings over the cable, without drive mode.

## Restore {#restore}

The radio reads files under different names than it writes, so a new export never replaces an import file.

1. On the computer, make a copy of the saved `memo.txt` and name it `mem.txt`. Your own `user.txt` keeps its name. Do not rename `settings.txt`: write a short [`setting.txt`](./files.md#setting-one) with only the settings you want at every start.
2. Check its first line: **9999** for `mem.txt`, **9998** for `user.txt`, **9997** for `setting.txt`. Without it the radio ignores the file.
3. [Open the drive](#usb-drive) and copy the file onto it.
4. Eject, then switch off and on normally. Look at the result under **Recall** or **Station**.
5. Go back to drive mode and delete `mem.txt`.

::: warning Do not leave mem.txt on the drive
It is applied at every start and overwrites the slots it lists, also those you have changed since with **Store**.
:::

The other two stay on the drive. `user.txt` replaces the whole built-in station list for as long as it is there, so copy it back only if you made your own list. Take your saved `user.txt`, not `stations.txt`. `setting.txt` sets the settings it lists at every start.

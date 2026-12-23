---
description: Read SIGNAL 39/07 as strength and clearness, steer by the second number, and find and remove the noise in your home.
---

<script setup>
import LessonPath from "../../src/ui/components/learn/lesson-path.vue";
import Spotlight from "../../src/ui/components/learn/spotlight.vue";
import SignalStrongClear from "../../src/ui/components/learn/signal-strong-clear.vue";
import SignalDecibels from "../../src/ui/components/learn/signal-decibels.vue";
import NoiseKinds from "../../src/ui/components/learn/noise-kinds.vue";
import NoiseRoom from "../../src/ui/components/learn/noise-room.vue";
</script>

<LessonPath lesson="noise" />

# Signal and noise

After this lesson you can tell a strong station from a clear one, find what is buzzing at home, and check with the radio itself whether a change helped.

<Spotlight :on="['signal', 'plot']">

**39 is the strength** of everything that arrives, station and noise together. Its name is RSSI.

**07 is the clearness:** how far the station stands above the noise. Its name is SNR, signal-to-noise ratio.

The plot shows the last minute of both, strength in green and clearness in yellow.

</Spotlight>

## Strong is not clear {#goal}

Three minutes after that picture the same station had faded to `31/00`, with the same antenna in the same place. The local FM station shows it even better: the weaker reading is the one to keep.

<SignalStrongClear />

**What to do:** steer by the second number. As a rule of thumb for shortwave, 4 gives you words that come and go, 10 a programme you can follow, 20 comfort. A steady 15 beats a 25 that keeps dropping to 3.

Once noise is mixed into a signal, nothing separates them again. An amplifier makes both louder.

## Decibels in one minute {#decibels}

Both numbers are in **decibels** (dB). Decibels multiply: each 10 more is ten times the power.

<SignalDecibels />

6 dB is also twice the voltage, and one step on an S-meter, for example from S8 to S9. The strength counts from one microvolt (dBµV), the clearness from the noise.

A change of 1 or 2 dB tells you nothing, because fading moves the numbers by more than that while you look. Trust 3 dB or more.

## What is left without a station {#noise-floor}

On a frequency where nobody transmits, the radio still shows a strength. That reading is your **noise floor**, and a station has to stand out above it. Lower is better there. Read it on such an empty frequency, and do not work it out by subtracting one number from the other.

The noise comes from three places, and each needs its own answer:

<NoiseKinds />

## Make your room quiet {#noise-hunt}

The station in this picture never changes. Remove the noise around the radio and watch the station come out. Then put everything back and try the wire instead.

<NoiseRoom />

The loudest source hides the others, so go on when the first step does little. Wire lifts the station and the noise together. That is why the quiet room comes first and the antenna second.

**What to do:** hunt in your own room.

1. Run the radio on its battery, with every cable unplugged.
2. Tune to an **empty** frequency near your station, where you hear no station and the schedule lists none. The first number now shows only noise.
3. Switch things off one at a time: chargers, LED lamps and dimmers, screens, the router, a solar inverter. When the number drops, you have found one.
4. Carry the radio through the rooms. The number rises near a source and falls in a good place, often at a window.
5. Go back to the station. Its second number should be higher now.

## Did it help? {#compare}

Reception goes up and down by itself, so one look proves nothing.

1. **A:** stay on one station for a full minute. Note where the second number sits most of the time.
2. **B:** change **one** thing, and watch for another minute.
3. **A again:** undo the change. If the number goes back, and B was better by 3 dB or more, the gain is real.

If only the first number rises, you have added noise, or the signal is now too strong for the radio. Undo it. Good test stations and all the cases are in the [full method](/learn/antennas/measuring#a-b).

<span id="antenna-test"></span>Whether a longer antenna is worth it has a test of its own, in the [next lesson](/learn/antennas/#enough).

## At your radio {#at-your-radio}

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-backlight.png', alt: 'The menu item Backlight set to 90, with the word Plotter below it.', do: 'Set Backlight to 90', text: 'This turns the plot on. On this firmware some brightness values are also switches.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-17490.png', alt: 'Shortwave, 17490 kHz in AM, SIGNAL:39/07 with a green dot. In the plot the green and the yellow curve go up and down.', do: 'Read the second number', text: 'The green dot says that the radio accepts this as a station. The curves swing: fading.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-17490-faded.png', alt: 'The same station three minutes later: SIGNAL:31/00, the dot is grey, and the yellow curve stays near the bottom.', do: 'Wait a minute before you judge', text: 'Three minutes later: 31/00, and the dot is grey. A distant station swings that much by itself.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-15690.png', alt: 'Shortwave, 15690 kHz: SIGNAL:13/00, the dot is grey, and the plot is flat. The orange line reads 0800-0830 CHN China Radio Int.DIGITAL M Oc.', do: 'Learn what nothing looks like', text: '15690 kHz, two minutes after the first picture: nothing to hear, 13/00, a flat plot. The frequency is not empty, though: the orange line lists a digital broadcast for Oceania.' },
  ]"
/>

What the bars, the arrows and the curves mean in detail: [Signal and noise on the display](/receivers/ats-mini-berndt/signal). On another radio, look for an S-meter or signal bars for the strength, and judge the clearness by ear.

If your quietest place still gives less than about 10, the band is probably the limit and not your room. Take another hour or another frequency from the [Planner](/planner/).

## Sources {#sources}

- Peter Neufeld: [A little antenna story](https://peterneufeld.wordpress.com/2025/12/22/a-little-antenna-story-or-how-your-miniradio-listens-to-the-world/), on why noise cannot be removed afterwards.
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf), on when more antenna stops helping.
- ITU-R: [Recommendation P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372), on noise from homes and from the sky.

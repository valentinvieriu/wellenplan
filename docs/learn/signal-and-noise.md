# Signal and noise

How to make a station clearer: lower the noise first, then ask for more signal. This works with any radio that shows a signal strength, and with your ears alone.

## The goal {#goal}

Two numbers describe reception:

- **RSSI** is the strength of everything that arrives, station and noise together.
- **SNR** (signal-to-noise ratio) is how far the station stands above the noise, in decibels (dB). This is what you hear as clarity.

![Three pairs of bars for station and noise. At the desk the station is 10 dB above the noise. With a longer wire both bars are higher, and the gap is still 10 dB: louder, not clearer. At the window the station is as strong as at the desk but the noise is much lower, and the gap is 24 dB: clearer.](./img/signal-noise-snr.svg)

_More wire raises station and noise together. Less noise widens the gap. The numbers are examples._

**Go for the highest SNR and ignore the RSSI.** Once noise is mixed into the signal, nothing separates them again: an amplifier or a longer wire makes both louder.

**What to do:**

1. Run the radio on battery, with the charger and other cables unplugged.
2. Take it to a window, away from lamps, screens and chargers.
3. Move and turn it slowly, and stay where the SNR is highest and steady. A steady 15 beats a 25 that keeps dropping to 3.
4. If the best place still gives less than about 10, the band is probably the limit and not your room. Try another time or another frequency of the same station ([Planner](/planner/)).

## Where the noise comes from {#noise-floor}

What is left when no station is there is your **noise floor**. It has three parts, and each needs a different answer:

| Noise          | Sounds like                                                                                    | What helps                                                         |
| -------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| From your home | Buzz, hash, regular ticks. Weaker when you walk away.                                          | Distance, battery, switching it off                                |
| From nature    | Even hiss, and crackle from lightning. Also outdoors.                                          | Another band or another hour                                       |
| From the radio | Even hiss that stays the same with the antenna in or out. Steady whistles on fixed frequencies | More antenna against the hiss, another frequency against a whistle |

Noise from your home is the one you can change, and indoors it is usually the strongest. Common sources are chargers and USB power supplies, LED lamps and dimmers, screens, routers, solar inverters and DSL lines.

Natural noise is strongest below 10 MHz. A thunderstorm within a few hundred kilometres adds crackle there.

### Finding a household source {#noise-hunt}

1. Tune to an **empty** channel between stations. The signal strength now shows only noise, and lower is better.
2. Switch suspects off one at a time and watch the reading. When it drops, you have found one.
3. Or carry the radio through the rooms. The noise rises as you come closer to the source.
4. Go back to a station and check that its SNR has gone up.

Cables count too. One radio showed 8 dB more SNR on the same FM station with a different [USB cable](/receivers/ats-mini-berndt/signal#usb-cable). Readings also drift on their own, so compare more than once.

## Is more antenna worth it? {#antenna-test}

Tune to an empty channel, push the telescopic antenna in, then pull it out fully, and compare the noise:

- **It rises clearly:** the radio already hears the noise of its surroundings. A bigger antenna would raise station and noise alike. Look for a quieter **place**.
- **It hardly changes:** the radio's own noise is the limit. More **antenna** helps: a connection to ground, more height, more length.

The answer can differ from band to band. The steps, and how many dB count as "clearly": [Is the antenna big enough?](/learn/antennas/measuring#enough-antenna)

## Comparing two setups {#compare}

Reception goes up and down by itself, so a quick look proves nothing. Change **one** thing at a time, watch each setup for a full minute on the same station, and go back to the first one to confirm.

Judge by the SNR. A gain of 3 dB or more is real, 1 or 2 dB is flicker. If the RSSI goes up and the SNR does not, you added noise, or the signal is now too strong for the radio (overload): undo the change. The steps and a table of all cases: [A against B](/learn/antennas/measuring#a-b).

Slow swings on a shortwave station are [fading](./day-night-and-the-sun.md#propagation), not noise.

::: tip On the ATS Mini
Where the two numbers are, and how to use its signal plotter: [Signal and noise on the ATS Mini](/receivers/ats-mini-berndt/signal).
:::

## Sources {#sources}

- Peter Neufeld: [A little antenna story](https://peterneufeld.wordpress.com/2025/12/22/a-little-antenna-story-or-how-your-miniradio-listens-to-the-world/), on why noise cannot be removed afterwards.
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf), on when more antenna stops helping.

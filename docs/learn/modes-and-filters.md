---
description: Pick the right mode, tune a quacking voice until it sounds natural, and choose how wide your radio listens.
---

<script setup>
import LessonPath from "../../src/ui/components/learn/lesson-path.vue";
import Spotlight from "../../src/ui/components/learn/spotlight.vue";
import ModeScope from "../../src/ui/components/learn/mode-scope.vue";
import SsbTuner from "../../src/ui/components/learn/ssb-tuner.vue";
import FilterLab from "../../src/ui/components/learn/filter-lab.vue";
</script>

<LessonPath lesson="modes" />

# Modes and filters

After this lesson you can pick the right mode for what you hear, turn a quacking voice into a natural one, and choose a filter that suits the station.

<Spotlight :on="['mode']">

The box says **AM**. That is the **mode**: how the station put its sound onto the wave. China Radio International sends in AM, so the radio has to listen in AM.

The other setting of this lesson, the width of the filter, is not on this screen. It is in the menu.

</Spotlight>

## Four modes {#modes}

A radio wave alone is silent. The station changes it in step with the sound, and your radio turns the changes back into sound. Both have to use the same method.

<ModeScope />

- **AM** (amplitude modulation) keeps a steady wave on the air, the **carrier**. The sound sits beside it twice, as two mirrored **sidebands**.
- **FM** (frequency modulation) needs a lot of room. In return static hardly matters, and stereo and the station's name fit in as well.
- **SSB** (single sideband) sends one sideband and nothing else, which saves power and room. **USB** is the upper one, **LSB** the lower one.

**What to do:** choose the mode by what you are after.

| Mode | Use it for                                               | With the wrong mode you hear                   |
| ---- | -------------------------------------------------------- | ---------------------------------------------- |
| AM   | Broadcasts on longwave, mediumwave and shortwave         | In USB or LSB: a whistle as you tune           |
| FM   | Local radio, 87.5 to 108 MHz                             | No choice on the ATS Mini: the FM band sets it |
| LSB  | Amateurs below 10 MHz                                    | In AM: mumbling or quacking                    |
| USB  | Amateurs above 10 MHz, aircraft, ships, and data signals | In AM: mumbling or quacking                    |

## Why it quacks {#ssb}

An SSB station leaves out the carrier, so your radio has to put one back. It uses a tone of its own, the **BFO** (beat frequency oscillator). If that tone is 100 Hz off, every tone of the voice is 100 Hz off as well.

A voice is a ladder of tones, for example 200, 400 and 600 Hz. Moved by the same number of hertz, they no longer fit together, and the voice sounds like Donald Duck.

<SsbTuner />

**What to do:**

1. Switch to LSB below 10 MHz, to USB above it.
2. Turn slowly until the quacking becomes words.
3. Go on in steps of 10 Hz until the voice sounds natural.
4. If it never turns into words, try the other sideband.

AM is more forgiving. The station sends its own carrier, so a few hundred hertz off do no harm.

## How wide to listen {#bandwidth}

A radio does not listen to one frequency but to a strip around it, and a filter blocks what is outside. The radio's **bandwidth** number is the highest tone that passes. An AM station has its sound on both sides, so at 3.0 the radio hears 3 kHz to each side.

<FilterLab />

Noise is spread evenly, so half the width lets in half the noise.

**What to do:**

1. Start at about 4 kHz on an AM broadcast. If it is strong and alone, go wider.
2. If a neighbour or noise disturbs, go one step narrower at a time, down to about 2.5 kHz. Stop as soon as you can follow the voice.
3. For a voice in SSB take 2 to 3 kHz. There the number is the whole strip, because there is only one sideband.

## At your radio {#at-your-radio}

Tune in a shortwave broadcast that the [Planner](/planner/) calls likely, then:

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/learn-mode.png', alt: 'The Mode list on 17490 kHz: LSB, USB, AM, FM, LSB. AM is highlighted in blue', do: 'Menu 3, Mode: AM', text: 'Turn to USB for a moment and tune 1 kHz lower: the carrier of the station becomes a whistle. Then go back to AM and to the station.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-bandwidth.png', alt: 'The Bandwidth list on 17490 kHz: 2.0, 2.5, 3.0, 4.0 and 6.0. 3.0 is highlighted in blue', do: 'Menu 5, Bandwidth', text: 'Turn from 6.0 down to 2.0 and listen: the noise gets less, and the voice gets duller. Click on the width you like best.' },
    { src: '/receivers/ats-mini-berndt/screens/usb-step.png', alt: 'The Step list in USB: 0.1, 0.5, 1, 5, 9. 1 is highlighted. The frequency reads 6070 with a small .059 behind it', do: 'For a voice in SSB: Menu 2, Step: 1', text: 'Choose LSB or USB under Mode first. Then turn until you hear quacking. The small digits are hertz.' },
    { src: '/receivers/ats-mini-berndt/screens/usb-main.png', alt: 'The normal screen in USB: the box on the right reads USB, the frequency 6070 with a small .059', do: 'Menu 4, Bfo', text: 'Turn until the voice sounds natural, then click. Each step moves it by 10 Hz.' },
  ]"
/>

Where to find amateurs, and at what hour: [a first try at SSB](/receivers/ats-mini-berndt/everyday-use#ssb). On another radio, look for a switch **AM/SSB** or **USB/LSB**, a knob for fine tuning, and a switch **BW** or **Wide/Narrow**.

## Sources {#sources}

- Wikipedia: [Single-sideband modulation](https://en.wikipedia.org/wiki/Single-sideband_modulation), [Beat frequency oscillator](https://en.wikipedia.org/wiki/Beat_frequency_oscillator).
- Silicon Labs, [AN332](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf): the filters of the ATS Mini's receiver chip.
- That a filter's number counts one side of an AM station: The SWLing Post, [Your (new) radio's filters may be wider than you think](https://swling.com/blog/2023/04/psa-your-new-radios-filters-may-be-wider-than-you-think/), with audio spectra of a radio of the same chip family. The [data sheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf) fits: it tests the 2 kHz filter with a 1 kHz tone. Not measured on this radio.

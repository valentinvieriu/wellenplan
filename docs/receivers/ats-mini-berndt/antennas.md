# Antennas for the ATS Mini

## When will another antenna help? {#short}

Start with the whip that came with the radio. Extend it fully, unplug the charging cable, hold the case and move to a window. On AM, listen for a voice you can follow and watch the [second SIGNAL number](./signal.md#numbers). On FM, watch the [stereo percentage](./signal.md#fm-stereo).

| What you notice                                          | What to try                                                                                                     |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| The sound gets worse when you let go of the case         | [A loose USB cable](#external) as a counterpoise                                                                |
| The whip picks up a buzz indoors                         | [Find the source](./signal.md#noise) before adding wire. Try a [loop](#types) you can turn away from the noise. |
| Weak shortwave stations outdoors, even with the whip out | Compare [a short wire](#external) with the whip on the same station.                                            |
| One local station appears in several places              | Shorten the whip or reduce [06 Gain/AGC](./controls.md#gain-agc). The input may be overloaded.                  |
| You already have a rooftop antenna                       | [Check the cable and termination](#coax) before connecting it.                                                  |

## Get the most out of the supplied whip {#telescopic}

### Start with the band {#telescopic-use}

- **Shortwave.** Hold the receiver with the whip upright. For a useful comparison, take the whole radio away from the desk. A small change of angle usually matters less than a quieter position.
- **Mediumwave and longwave.** The ATS Mini has no internal ferrite rod. Both bands use the whip, so moving to a quiet window can help here too. [Try mediumwave after dark](./everyday-use.md#mw).
- **FM.** Rotate the whip, try it flat and upright, then move 10–30 cm. For a horizontal signal, aim the **side** of the rod towards the transmitter. Give the [stereo indicator](./signal.md#stereo-raise) a few seconds to settle. On a V4, check how the headphone lead changes the result.
- **Single sideband.** Put the radio and antenna in position before adjusting voice pitch. [Why the pitch can wobble](#theremin).

### How much does length matter? {#telescopic-length}

The supplied whip varies by seller. Berndt reports 76 cm and Neufeld 70 cm. At 100 MHz on FM, 75 cm is a quarter wavelength. Near 6000 kHz, the wavelength is about 50 **metres**, so either whip acts as a short probe. It picks up the electric field where you put it. See [how the rod works](/learn/antennas/telescopic#probe).

### Before buying a longer whip {#telescopic-longer}

On a quiet AM channel, compare the hiss with the whip collapsed and fully extended. If the hiss rises clearly, the radio already hears plenty of outside noise. A longer whip in that spot may raise both the signal and the noise together. If you hear little change, [try a counterpoise or a short wire](#external) before buying anything.

On FM, start with the whip fully out, then retract it one section at a time. A quarter wavelength is a useful comparison. The ATS Mini’s high-impedance socket, your hand and nearby objects all affect which length works best. The [Planner’s antenna advice](/planner/how-we-calculate#antenna-size) explains why you need to try it.

Peter Neufeld found that rods longer than about a metre rarely improved his signal-to-noise ratio. If yours is much shorter than 70 cm, comparing it with a 70–100 cm whip is a reasonable trial. [How to compare antennas](/learn/antennas/measuring#a-b).

### Protect the socket {#telescopic-care}

Match the supplied **SMA** connector, including the centre contact. RP-SMA connectors used for Wi-Fi can look similar and have the opposite centre contact. Fit the whip finger-tight. Support the radio while adjusting the rod and remove the whip for transport.

## Try a cable or a short wire {#external}

::: warning Before attaching wire
Keep antennas away from power lines and anywhere a falling wire could reach one. Take down temporary outdoor wires well before storms arrive. Never handle an antenna during a storm. Static can damage the receiver even on [boards with protection diodes](./signal.md#hardware). Never connect a wire to a mains socket or its earth contact. [Antenna safety](/learn/antennas/#safety).
:::

![Two separate tests. In the first, the receiver has a loose USB cable attached and nothing at its far end. In the second, a reel wire clips to the metal rod above its base.](./img/antenna-connections.svg)

_Try one change at a time. The **blue cable** extends the radio’s circuit ground. The **yellow wire** extends the aerial itself. The drawing shows the connections schematically._

1. **Try the ground side.** Leave the radio on the table. Plug a USB cable into the radio and leave the other end loose. If this gives the same improvement as holding the case, the cable can act as a _counterpoise_, a conductor on the ground side of the antenna. [Try the full comparison](./signal.md#antenna-session).
2. **Try the signal side.** Remove the cable. Support 2–5 m of light insulated wire so it won’t pull on the whip. For a [window wire](/learn/antennas/build-sheets#window-wire), clip the free lead to the rod, routing the wire away from electrical equipment.
3. **Check the result.** Compare a full minute on the [signal plotter](./signal.md#plotter) with and without the wire. If the first number rises but the second drops, try less wire, move it away from household noise, or [check for overload](./signal.md#more-noise).

### Using an XHDATA AN-80 reel {#reel-wire}

This 7 m wire comes with a 3.5 mm plug and a clip adapter. **The ATS Mini’s 3.5 mm socket is for headphones.** Use the supplied adapter as in the yellow drawing above.

1. Plug the reel lead into its adapter. Support the reel independently.
2. Follow the [static precautions](/learn/antennas/reel-wire#safety). Fit the clip to the lower metal section of the whip, clear of the socket collar.
3. Compare a short run of wire with the full length, then unclip it and listen again. The benefit often comes from reaching a quieter spot. [A first evening with a reel wire](/learn/antennas/reel-wire#procedure) gives a longer test.

The AN-80 hasn’t been tried on the reference V4. The clip’s electrical contact and the effect of using the full 7 m are open questions.

## Choose a loop or an outside antenna {#types}

| Purpose                                | Connection to the ATS Mini                                                                                                                                                                                                                                                               |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reduce local interference on shortwave | Neufeld’s [broadband loop](/learn/antennas/build-sheets#broadband-loop) plugs into the SMA socket. Rotate the loop for the quietest background.                                                                                                                                          |
| Improve mediumwave                     | Choose a [tuned loop](/learn/antennas/types#tuned-loop) with a cable output or pickup turn. Other portables often couple to a loop through their internal ferrite rod. This radio has none.                                                                                              |
| Put the aerial farther from the room   | Use an antenna meant for a feed line, such as an [outdoor wire with transformer](/learn/antennas/build-sheets#wire-coax) or a [loop on the ground](/learn/antennas/build-sheets#loop-on-ground). For a powered antenna use the maker’s power feed and keep DC away from the radio input. |
| Use a fixed aerial on FM               | Try an [FM dipole](/learn/antennas/build-sheets#fm-dipole) on thin coax. Compare with and without headphones on a V4.                                                                                                                                                                    |

### Why the antenna input matters {#input}

Neufeld reports a high-impedance input of about **1 MΩ in parallel with 25 pF**. A short whip can work directly on this input. Putting a length of coaxial cable between the whip and the receiver adds capacitance and can lose much of the signal. Move the whole radio or use an antenna designed to feed a cable. [How cable capacitance affects a short antenna](/learn/antennas/telescopic#divider).

### Connecting coax {#coax}

For a shortwave antenna designed for a 50 or 75 Ω cable, the receiver end should present the load the cable expects. Without it, readings can vary sharply with frequency. Neufeld suggests a matching transformer or a resistor equal to the cable impedance across the input. Check how a powered antenna feeds DC before adding any termination.

Support the heavy cable on the desk. Run a short, flexible lead such as RG-174 or RG-316 to the SMA socket. With an outdoor installation, follow local grounding and electrical safety requirements. A [choke](/learn/antennas/design-rules#feed) can help if noise travels along the outside of the shield.

## Pitch changes when you touch the whip {#theremin}

In USB or LSB, touching the antenna base may make a voice or tone slide in pitch. Set the radio down, let go of the rod and [fine-tune again](./controls.md#ssb-tuning). You may also hear the effect when switching antennas.

Neufeld calls this the _Theremin effect_. He traced it to oscillator leakage at the antenna socket and reports that a small [external filter adapter](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/) reduced the effect on his V4. For ordinary AM listening there’s little reason to build one.

## What still needs a listening test {#unknown}

These external antennas haven’t been tested with the reference V4. The preferred FM termination, the sensitivity with passive 50 Ω loops and the connection Berndt used for his Tecsun mediumwave loop remain uncertain. Keep a [short record](/learn/antennas/build-sheets#log) of the frequency, time, antenna, readings and what you could hear.

## Sources {#sources}

- Peter Neufeld’s [whip and counterpoise tests](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/), [broadband magnetic loop and input notes](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) and [V4 hardware comparison](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/).
- Berndt’s [listening routines](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag) describe his mediumwave loop. His [FM scan notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic) describe the whip.
- [XHDATA AN-80 specifications](https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna) and [reel wire sources](/learn/antennas/reel-wire#sources).

---
title: Heterodyne (or, Why Analog?)
date: 2026-11-29
description: The most important thing I've learned about computers is that you can't trust them with everything. Let's talk about electric instruments.
image: ../../assets/images/blog/theremin.jpg
imageAlt: Leon Theremin playing his instrument (the theremin)
slug: heterodyne
---

As part of a class at Brown named "Robots (re)Imagined: Art, Engineering, and Speculative Futures," students were assigned to read chapter 3 of W. Patrick McCray's *Making Art Work*, titled "Heterodyne". I would know, mainly, because I took the course; but also because I was already pretty familiar with the heterodyne by the time I read it, and still consider it to be one of the most impactful texts to me as an engineer.

Part of the reason for having a maker blog at all was this post. I wanted to talk about heterodynes *really badly* ever since I finished building my theremin last spring, and never really had a chance. The basic principle is very easy: the heterodyne mixes two signals to produce the sum and the difference of their frequency. Thanks to this, AM radios are able to mix down extremely high bands to audible wavelengths. More importantly to me, thanks to this, we have **The Theremin**.

## The Theremin

What is the theremin? Wow, I'm so glad you asked. Generally, the capacitance of your hand is pretty small, but enough to produce a change of a few thousand hertz on an oscillator running at 160kHz. This is far too high for a human to hear, but by heterodyning it with a reference frequency, also at 160kHz, you can shift that pitch range into the human hearing range, and _voila_: the analog theremin.

![Image](../../assets/images/blog/carolina.jpg)
*Above: Carolina Eyck, the best thereminist alive today*

I first discovered the theremin through clicking random links on Wikipedia, and spent a vacation sneaking looks at my phone to look up heterodyne circuits, mixers, and amplifiers, becoming increasingly more confident that this was within my reach as a project. At that point I decided if I didn't at least try, it would haunt me the rest of my life. So I set myself a modest budget of $40, about half of the cost of an OpenTheremin, and set off.

## Trouble in Paradise

Of course, I vastly overestimated what I knew about high-frequency electronics in my sophomore year of college, having only taken one course on analog circuit design. I discovered very quickly that I could not use breadboards due to the aforementioned parasitic capacitance. But even on a protoboard, the level of adjustment needed on the variable capacitors was so small at 160kHz that it was incredibly easy to overshoot. Worse, I had run a SPICE simulation for peace of mind, but placed so much faith in it that I could not see that the rest of the components on the oscillator (the ceramic capacitors, the NPNs, etc.) had their own non-ideal properties. 

Somehow, armed with only an oscilloscope, I eventually managed a pretty good signal out of both oscillators. And the mixer, aside from the additional JFETs to block signal reflections (which the schematic I referenced seemed to neglect entirely), went pretty smoothly as well. At this point I no longer needed to use the specialized inductors I'd bought, and I was happy to work with a $10 box of inductors from Amazon. Unlabeled inductors, that is. Then this happened.

![Inductors spilled all over floor](../../assets/images/blog/inductors.jpg)

I think this image speaks for itself in magnitude of grief. Unwilling to spend more money, I spent an additional countless hours testing them with a multimeter and rearranging them as best I could, but it was mostly fruitless. There was still the amplifier, and this is where I was going to meet my arch-nemesis face to face.

## SPICE, Again

Continuing with the trend of blindly trusting SPICE, I was fully sure that the F/V circuit included in the reference schematic was okay, after being able to simulate it myself.

![F/V converter in schematic](../../assets/images/blog/winebox-fv.png)

In fact this is fully untrue, and Jachoman said as much in the comments section 10 years ago:

> [...] I'm not sure if this schematic really works. [...] I've also simulated the filter [which] is after the volume section and i think it is wrong, the two 4.7pF capacitors [don't] work well together.

These two capacitors create their own weird resonant circuit, which I did not have the expertise to deal with whatsoever. So I used a technique that proved incredibly helpful throughout this project, and just added gain stages, choosing also to remove almost the entire circuit here in favor of one NPN amplifier, which worked wonders with a reduced resonant filter. 

Lastly, the amplifier was also completely wrong. To be honest, I could not even get it to simulate at all. Thankfully VCAs are esentially a solved field, so I just went with a long-tailed pair, and this gave me very little trouble. Below is the schematic I had after SPICE but before real testing, so you'll notice it has most of the initial design changes, but not the gain stages, etc.

![Full schematic](../../assets/images/blog/schematictheremin.jpg)

## The Enclosure

I shudder to think of the enclosure. The actual wood box was terribly easy, even fun the whole time. Really, using a bandsaw is one of the most therapeutic things you can do after trying to debug circuits you cannot see. If the cut doesn't match the mark, you messed up, try again. 

![Enclosure without electronics](../../assets/images/blog/enclosure.jpg)

But when I say I was trying to stick to my budget with this project, I really mean it, and by this point between the aluminum rods for the antennae and the specialized components, I had nothing left. To this end, to find a proper power input and signal output, I started scrounging for stuff to scrap. I ended up desoldering a 3.5mm jack from a random USB device and a 12V barrel jack from a burnt Arduino board. Surprisingly, this did not backfire.

But what gave me the most trouble (and really shouldn't have) was mounting the oscillator protoboards. For reasons I cannot fully understand a year after the project, I decided to use plastic tubes as standoffs, which had no screw holes, so I just glued them to the wood and taped the screws at the top. This is almost embarrassing to admit, but at this point it had been three months of nearly constant work, and I was getting very exhausted, so I will give myself a pass. This once.

## The Result

After much more tuning, and having it break on me numerous times, the theremin was done!

![Full theremin](../../assets/images/blog/fulltheremin.jpg)

The sound was pretty good, which was satisfactory enough to me. However, it seemed to start wobbling around the higher frequencies for reasons I did not fully understand. This made it hard to play for long periods of time. My own lack of faith in the pitch field also kept me from learning to play, in fear I would develop bad habits.

All this to say, I learned a tremendous amount from my mistakes and my successes in this project, and now that the initial impression has worn off I'm looking to work on a second version sometime soon, with a larger budget, more testing, and more expertise. I still want to keep it outside of a PCB, mostly because I think the wires look cool.

Thanks for reading my first blog post!

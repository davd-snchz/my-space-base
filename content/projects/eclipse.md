---
title: Eclipse (formerly Aigis)
summary: A voice assistant that lives on my own PC, speaks Spanish, and hands the heavy work to Claude while we keep talking.
start: "2026-08"
status: active
role: Solo
stack: [Python, Pipecat, llama.cpp, Gemma, Parakeet, Qwen3-TTS, WebRTC, TypeScript, React, Claude Agent SDK, Docker, Tailscale]
traits: [agents, real-problems]
featured: true
order: 2
tone: night
links:
  repo: https://github.com/davd-snchz/Aigis
---

## Why on my own machine

Talking to a machine only feels natural when it answers fast and knows when you have
finished speaking. Most voice assistants solve that with someone else's cloud. I
wanted the whole conversation on my own hardware.

## Listen, think, speak

Three models share one 16 GB graphics card (an RX 9060 XT, through Vulkan):

- **Listen.** Parakeet turns speech into text in about 50 ms.
- **Think.** Gemma 4 12B, through llama.cpp.
- **Speak.** Qwen3-TTS starts to sound about 65 ms after it gets a sentence, in a voice
  I designed for it.

You can hold a key while you speak, or leave the mic open and let Silero and Smart Turn
work out when you are done. Interrupt it and it goes quiet. Cough, and it only lowers its
voice until it is sure you had nothing to say.

I open it from the PC or the phone. The app sends the sound over WebRTC and Tailscale,
and nothing is exposed to the internet.

## When it needs help

Reading files, searching the web or going through logs is too much for a small model. It
passes those jobs to Claude, which works in the background while the conversation goes
on, and tells me the result when nobody is speaking. That part does leave the machine.

It is also how I chose the model. I tested four on calling the right tool in Spanish.
Gemma got 9 out of 9. The ones that failed usually said "I'll delegate that" and then
did nothing.

## Where the time goes

In the first prototype the slow part was the voice, not the language model. Moving
speech synthesis to a C++ engine fixed that. Now the server needs between 0.7 and 0.9
seconds from the end of your sentence to the first sound, except on the first turn after
waking up, which takes up to 2. Most of it goes on the model's first word and on waiting
for a whole sentence before speaking. That wait is what I want to cut next.

## A drone that answers back

Eclipse is one half of a bigger idea. DroneSwarm is about agents coordinating with each
other; Eclipse is about people talking to an agent. The next project joins both in
hardware: a small drone with a camera, a microphone and a speaker, flown by an AI that
understands what it sees and talks back through Eclipse.

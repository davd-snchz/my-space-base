---
title: Eclipse (formerly Aigis)
summary: A real-time voice agent that listens, reasons and speaks, running fully on my own machine.
start: "2026-08"
status: active
role: Solo · early stage
stack: [Python, PyTorch, Whisper, llama.cpp, Gemma, Qwen3-TTS, Silero VAD, AMD ROCm]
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
wanted the whole loop on my own hardware.

## Listen, think, speak

A pipeline of local models, each behind its own adapter so any piece can be swapped:

- **Listen.** Silero for voice activity, Whisper (ONNX) for speech-to-text, and a
  turn detector that decides when you are done, not just when you are quiet.
- **Think.** Gemma through llama.cpp.
- **Speak.** Qwen3-TTS, fed sentence by sentence through a double queue, so synthesis
  and playback overlap with generation.

## The slow part was not the model

I profiled the full pipeline on an AMD GPU (ROCm). The bottleneck was not the language
model: it was speech synthesis. The current work moves it to a C++ streaming engine
to cut the time to first audio.

## A drone that answers back

Eclipse is one half of a bigger idea. DroneSwarm is about agents coordinating with each
other; Eclipse is about people talking to an agent. The next project joins both in
hardware: a small drone with a camera, a microphone and a speaker, flown by an AI that
understands what it sees and talks back through Eclipse.

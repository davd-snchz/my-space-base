---
title: QuickTasks
summary: An open-source Linux desktop widget for tasks and calendar, with a C++ backend and a TypeScript frontend.
start: "2025"
status: shipped
role: Solo
stack: [C++, TypeScript, AGS, CMake, Hyprland]
traits: [real-problems]
order: 5
links:
  repo: https://github.com/davd-snchz/QuickTasks
---

## What it is

A calendar grid on the desktop where you add your own to-do tasks. It collapses into a
bar that shows the active task, and follows the colour palette of the Caelestia shell.

## How

A C++ CLI owns the data and the logic; an AGS (TypeScript) frontend draws the widget.
An install script builds the backend, installs the frontend and adds a launcher, so it
works with one command and one keybinding in Hyprland.

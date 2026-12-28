---
title: DroneSwarm
summary: A drone swarm with no central coordinator that reproduces the shape of a human hand in real time.
start: "2026-10"
status: active
role: Solo · design, implementation and deployment
stack: [C++, ROS 2, Fast DDS, Zenoh, VXLAN, Tailscale, RViz2, gtest, pytest]
traits: [systems, agents, real-problems]
featured: true
order: 1
links:
  repo: https://github.com/davd-snchz/DroneSwarm
---

## Nobody in charge

Make a swarm hold a shape without anyone in charge. No central planner, no fixed
assignment of drones to points: every drone decides on its own, from what it sees of
its neighbours, and the swarm still has to cover the target evenly. When a drone
drops out, the gap has to close. When a new one arrives, the swarm has to make room.

## How a drone decides

The client publishes the 21 landmarks of a hand. Only those points travel over the
network; each drone rebuilds the same dense domain from them, deterministically.

Each drone is its own process. Every tick (20 Hz) it computes its Voronoi cell over
the hand and moves a fraction of the way towards the cell's centroid. Run in every
drone at once, that is Lloyd's algorithm: gradient descent that converges to a
centroidal Voronoi tessellation, which spreads the swarm evenly over the hand.

- **Safety.** Every step is clipped to stay inside the drone's own cell, shrunk by
  half the safety radius, so no two drones get closer than 0.3 m.
- **Failures.** A neighbour that goes silent for 0.5 s stops counting, and the rest
  take over its part of the hand. Late joiners get the last hand on connect.
- **Clocks.** Dead reckoning uses local receive time, never the sender's clock.
- **Network.** Drones run across virtual machines and a laptop over a VXLAN overlay
  on Tailscale, so DDS multicast discovery works end to end. A second version swaps
  the overlay for Zenoh routers over TCP.

## Does it hold?

Thirty drones hold the hand, reshape as it opens and closes, close the gap when a
drone dies and absorb late joiners. The drone logic is tested with gtest against a
fake bus, checking only observable behaviour: coverage, minimum separation, dropouts,
dead reckoning, duplicate ids. The client is tested with pytest.

Next: a camera node (OpenCV + MediaPipe) so the swarm follows a real hand.

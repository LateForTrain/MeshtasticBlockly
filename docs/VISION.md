# MeshtasticBlockly — Vision

**Status:** First-release vision
**Project:** MeshtasticBlockly  
**Repository:** `MeshtasticBlockly`

## 1. Purpose

MeshtasticBlockly aims to make programming with Meshtastic accessible through a visual, block-based programming environment.

The project combines the learning experience of Blockly with the practical excitement of interacting with a real wireless mesh network. A learner should be able to create a simple program, run it, and see a meaningful result without first needing to understand Python, serial interfaces, LoRa radio, or the internal details of a mesh network.

The ambition is to make the first experience approachable: ideally, a new user can do something interesting within five minutes.

## 2. Vision

Create a beginner-friendly environment where people can learn programming concepts by experimenting with real Meshtastic devices and mesh networks.

The blocks should represent useful actions and information in terms that make sense to a learner. As confidence grows, users can combine blocks into increasingly capable programs and discover the technology behind them.

## 3. Guiding principles

1. **Learning by doing** — make it possible to build and run something useful quickly.
2. **Visual first** — use Blockly blocks rather than requiring users to write code.
3. **Real-world interaction** — connect programming concepts to physical devices and wireless communication.
4. **Progressive complexity** — start with simple, understandable blocks and introduce more advanced capabilities gradually.
5. **Local-first** — the initial experience should run locally and communicate with a locally connected Meshtastic device.
6. **Safe by design** — control what a program can do, particularly when interacting with radios or sending messages.
7. **Honest feedback** — show actual device and network information; distinguish measured facts from interpretation.
8. **Modular design** — keep the visual environment, application services, and radio integration separable.

## 4. Intended users

The initial audience is people who are curious about programming, electronics, radio communication, or Meshtastic. The environment should be approachable for younger users and beginners, while remaining useful enough to encourage further experimentation.

The design should not assume that users understand programming syntax, networking, serial ports, or radio terminology.

## 5. Experience we want to create

A learner should be able to:

- Open the application and understand where to start.
- Connect to a supported Meshtastic device.
- See basic information about the local node.
- Drag blocks into a workspace and connect them into a simple program.
- Run the program deliberately and see its result.
- Stop a running program.
- Save and reopen a project.
- Progress from reading device information to responding to events and, eventually, sending controlled messages.

## 6. Example learning projects

These are illustrative ideas, not a commitment that all will be part of the first release.

- **Radio Hello** — read information from the local node and display a friendly status.
- **Mesh Explorer** — explore information about nodes visible to the device.
- **Radio Chat** — learn about receiving and displaying messages.
- **Treasure Hunt** — use messages, simple logic, and possibly location information in a mesh-based game.
- **Environmental Monitor** — combine sensor readings with simple conditions and outputs.

The repository currently includes three loadable starter projects: a simple
message sender, a simple message receiver, and a more advanced example that
checks backend availability and inspects received packet fields. See
[`examples/how_to_use.md`](../examples/how_to_use.md) for setup, usage and
transmission-safety notes.

## 7. What this project is not

At this stage, MeshtasticBlockly is not intended to be:

- A replacement for the official Meshtastic applications.
- A general-purpose Python IDE.
- A full network-management or administration platform.
- A cloud-dependent service.
- An unrestricted environment for executing arbitrary JavaScript.
- A dependency or extension of the existing MeshAI project.

## 8. How we will judge success

The project is moving in the right direction when a beginner can create and run a small program, understand what it does, and see a real result from a Meshtastic device without needing to understand the underlying implementation.

The quality of the learning experience, reliability, and safety matter more than the number of available blocks.

# MeshtasticBlockly — Roadmap

**Status:** First-release preparation
**Last reviewed:** 2026-12-19
**Approach:** Keep the first release deliberately limited and verify the core Windows setup experience.

This roadmap describes a proposed sequence, not fixed dates. Each phase should produce something testable before the next phase expands the scope.

## Repository snapshot

The repository has a working frontend/backend prototype with local-node information, incoming message packets and controlled outgoing text messages.

- **Implemented:** Blockly workspace and toolbox, code generation, local save/load, Run/Stop/Pause execution, instruction limits, responsive batched execution, FastAPI health and local-node endpoints, Meshtastic serial auto-detection and automatic reconnection, backend status and local-node blocks, application-level message events, WebSocket delivery of text and packet metadata, incoming text and packet wait blocks, packet field selection, and controlled outgoing text-message block.
- **Verified:** The production frontend build succeeds. Backend unit tests are present; the frontend `npm test` command is still a placeholder.
- **Not yet implemented:** Persistent Blockly event handlers, node discovery, simulation mode, frontend automated tests, first-time user testing and refinement, and packaging.
- **Current evidence gap:** Neither outgoing message transmission nor local-node reads have recorded real-radio validation in the repository.

Phase 0 through Phase 4 are substantially complete. Controlled execution and device integration remain open in their recorded test and real-device validation areas. Phase 5 has an initial working message-event path, while persistent Blockly event handlers and recorded event testing remain open.

## Phase 0 — Repository and project foundation

**Goal:** Establish a clean, reproducible project structure.

- [x] Create the GitHub repository.
- [x] Create the initial repository folders: `frontend`, `backend`, `docs`, and `examples`.
- [x] Add an MIT licence.
- [x] Add and review the project README.
- [x] Move the Blockly TypeScript starter into `frontend/`.
- [x] Ensure `node_modules/` and build output are excluded from Git.
- [x] Confirm the frontend can be installed from its package files and started.
- [x] Commit the initial working frontend.

**Exit criteria:** A fresh checkout can install frontend dependencies and start the Blockly application.

## Phase 1 — Blockly frontend baseline

**Goal:** Establish a stable visual programming environment.

- [x] Start from the official Blockly TypeScript starter.
- [x] Load a Blockly workspace and toolbox.
- [x] Register the initial example block and JavaScript generator.
- [x] Generate and display JavaScript from the workspace.
- [x] Save and restore workspace state.
- [x] Prevent automatic execution on workspace load or change.
- [x] Improve the starter UI with a toolbar and separate code/output areas.
- [x] Add Run and Stop controls.
- [x] Define how program output and errors are shown.

**Exit criteria:** Users can build, inspect, save, restore and deliberately execute a Blockly program without it executing unexpectedly.

## Phase 2 — Backend foundation

**Status:** API and adapter implementation complete; automated and real-device testing remain.

**Goal:** Create a separate Python backend with a clear API boundary.

- [x] Establish the Python project and virtual environment.
- [x] Add FastAPI and the required backend dependencies.
- [x] Implement `GET /health`.
- [x] Add simple setup and start scripts for Windows.
- [x] Define typed response schemas.
- [x] Implement a thin Meshtastic adapter.
- [x] Implement `GET /node/local`.
- [ ] Test connection, successful reads, missing values and disconnection with recorded coverage.
- [x] Document how to start and test the backend.

**Exit criteria:** The backend can reliably report its health and return available local-node information from a connected supported device.

## Phase 3 — Controlled program execution

**Status:** Core implementation complete; recorded repeated-loop/infinite-loop coverage and persistent event-handler lifecycle remain open.

**Goal:** Allow users to run programs deliberately and safely.

- [x] Select JS-Interpreter as the initial execution environment.
- [x] Integrate JS-Interpreter with Blockly-generated JavaScript.
- [x] Define an initial approved application function (`addText`).
- [x] Implement Run and Stop behaviour.
- [x] Add execution instruction limits.
- [x] Yield between execution batches to keep the UI responsive.
- [ ] Add recorded repeated-execution coverage.
- [ ] Add recorded infinite-loop coverage and verify that Stop remains responsive.
- [x] Define the application API available to generated programs.
- [x] Implement a controlled bridge for asynchronous backend operations.
- [x] Handle program errors and backend failures.
- [x] Define execution lifecycle behaviour for programs that wait for events.

**Exit criteria:** Supported programs can run and stop reliably without unrestricted access to browser or backend capabilities.

## Phase 4 — Frontend/backend integration

**Status:** Initial read-only integration implemented; real-device validation remains.

**Goal:** Make selected backend information available to Blockly programs.

- [x] Add frontend API client functions.
- [x] Define and implement the frontend/backend data contract.
- [x] Display backend and device connection status.
- [x] Implement asynchronous communication between the execution environment and backend.
- [x] Add an initial backend status block.
- [x] Add a Boolean backend-availability block for program conditions.
- [x] Add an initial read-only Meshtastic block.
- [x] Read local-node information through the backend.
- [x] Display results and errors in the application.
- [ ] Test with a real Meshtastic device.

**Exit criteria:** A Blockly program can request and display real local-node information through the backend.

## Phase 5 — Event-driven architecture

**Status:** Message-event delivery, including packet metadata, is implemented; persistent Blockly handlers and recorded event testing remain open.

**Goal:** Enable Blockly programs to respond to events arriving independently of their execution sequence.

This phase establishes the foundation for receiving Meshtastic messages and other device events.

- [x] Define a common application event structure.
- [x] Implement a backend event broker.
- [x] Define initial event types and payloads.
- [x] Implement event publication from backend services.
- [x] Implement WebSocket event delivery.
- [x] Add a frontend WebSocket client.
- [ ] Define how Blockly programs register event handlers.
- [x] Integrate event delivery with JS-Interpreter.
- [x] Define how event handlers are removed when a program stops.
- [ ] Test with simulated events before connecting a real radio.
- [ ] Test multiple events, disconnection and reconnection.
- [x] Connect incoming Meshtastic messages to the event system.
- [x] Include sender identifiers, channel, SNR, RSSI, hop limit and packet ID in received text-message data when available.
- [x] Expose structured message packets and selectable fields to Blockly programs.

**Exit criteria:** A running Blockly program can register an event handler and respond to simulated and real Meshtastic events without polling the radio.

## Phase 6 — First beginner experience

**Status:** Beginner guide and starter projects are available; testing with a new user and incorporating feedback remain.

**Goal:** Make the application understandable and rewarding for a new user.

- [x] Create a short first-use path in the README and example guide.
- [x] Provide simple send and receive examples, plus a more advanced packet example.
- [x] Explain backend and device connection status and common errors in the example guide.
- [x] Add useful block descriptions and labels through Blockly block tooltips.
- [x] Provide example projects that users can load immediately from the application.
- [ ] Test the experience with someone unfamiliar with Blockly and Meshtastic.
- [ ] Refine based on observed difficulties.

**Exit criteria:** A beginner can complete a simple task with minimal guidance. The guide and example files are in place, but the exit criteria remain unverified until a beginner tries them and feedback is incorporated.

## Phase 7 — Expand learning capabilities

**Goal:** Add capability in response to learning value and user testing.

Candidate features:

- [ ] Node discovery and Mesh Explorer blocks.
- [ ] Incoming-message event blocks.
- [x] Controlled message-sending blocks.
- [ ] Sensor and GPS information.
- [ ] Conditions, loops and event-driven examples.
- [ ] Treasure Hunt or other mesh-based learning projects.
- [ ] Simulation mode for users without a radio device.

Each feature should have its own requirements, safety review and acceptance criteria before implementation.

## Phase 8 — Packaging and wider use

**Goal:** Make the application practical to install and use beyond the development environment.

- [ ] Decide on the supported operating systems.
- [ ] Select an application packaging approach.
- [ ] Define installation and update behaviour.
- [ ] Document supported devices and connection methods.
- [ ] Test setup on a clean machine.
- [ ] Prepare user and contributor documentation.
- [ ] Review accessibility, reliability and safety.

## Roadmap principles

- Keep radio-transmission features tightly scoped and rate-limited; validate them with real devices before expanding their capabilities.
- Do not confuse generated code with safely executable code.
- Prefer a small working feature over a large unfinished framework.
- Treat commands and events as separate interaction patterns.
- Prefer event-driven delivery over continuous polling for incoming messages.
- Validate architecture choices with prototypes before committing to detailed implementation.
- Keep the first release educational and deliberately limited.
- Update this roadmap when priorities or evidence change.
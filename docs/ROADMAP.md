# MeshtasticBlockly — Roadmap

**Status:** Active development; local-node read-only prototype implemented
**Last reviewed:** 2026-12-13
**Approach:** Build and verify small increments. Keep the first release deliberately limited.

This roadmap describes a proposed sequence, not fixed dates. Each phase should produce something testable before the next phase expands the scope.

## Repository snapshot

The repository has a working frontend/backend prototype through the initial Meshtastic local-node integration.

- **Implemented:** Blockly workspace and toolbox, code generation, local save/load, Run/Stop execution, instruction limits, responsive batched execution, FastAPI health and local-node endpoints, Meshtastic COM3 adapter, automatic reconnection, backend status block, and local-node information block.
- **Verified:** The production frontend build succeeds. The repository has no automated frontend or backend test suite.
- **Not yet implemented:** WebSocket events, Blockly event handlers, node discovery, message sending, simulation mode, automated tests, a beginner-first project, and packaging.
- **Current evidence gap:** No real Meshtastic radio or serial-device test is recorded in the repository.

Phase 0 through Phase 2 are substantially complete. The controlled execution work in Phase 3 and the initial read-only integration in Phase 4 are partially complete, with event lifecycle and real-device validation remaining.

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

**Status:** Core implementation complete; event lifecycle remains open.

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
- [ ] Define execution lifecycle behaviour for programs that wait for events.

**Exit criteria:** Supported programs can run and stop reliably without unrestricted access to browser or backend capabilities.

## Phase 4 — Frontend/backend integration

**Status:** Initial read-only integration implemented; device validation remains.

**Goal:** Make selected backend information available to Blockly programs.

- [x] Add frontend API client functions.
- [x] Define and implement the frontend/backend data contract.
- [x] Display backend and device connection status.
- [x] Implement asynchronous communication between the execution environment and backend.
- [x] Add an initial backend status block.
- [x] Add an initial read-only Meshtastic block.
- [x] Read local-node information through the backend.
- [x] Display results and errors in the application.
- [ ] Test with a real Meshtastic device.

**Exit criteria:** A Blockly program can request and display real local-node information through the backend.

## Phase 5 — Event-driven architecture

**Goal:** Enable Blockly programs to respond to events arriving independently of their execution sequence.

This phase establishes the foundation for receiving Meshtastic messages and other device events.

- [ ] Define a common application event structure.
- [ ] Implement a backend event broker.
- [ ] Define initial event types and payloads.
- [ ] Implement event publication from backend services.
- [ ] Implement WebSocket event delivery.
- [ ] Add a frontend WebSocket client.
- [ ] Define how Blockly programs register event handlers.
- [ ] Integrate event delivery with JS-Interpreter.
- [ ] Define how event handlers are removed when a program stops.
- [ ] Test with simulated events before connecting a real radio.
- [ ] Test multiple events, disconnection and reconnection.
- [ ] Connect incoming Meshtastic messages to the event system.

**Exit criteria:** A running Blockly program can register an event handler and respond to simulated and real Meshtastic events without polling the radio.

## Phase 6 — First beginner experience

**Goal:** Make the application understandable and rewarding for a new user.

- [ ] Create a short first-use path.
- [ ] Provide a simple example such as Radio Hello.
- [ ] Explain device connection status and common errors.
- [ ] Add useful block descriptions and labels.
- [ ] Provide example projects that users can load immediately.
- [ ] Test the experience with someone unfamiliar with Blockly and Meshtastic.
- [ ] Refine based on observed difficulties.

**Exit criteria:** A beginner can complete a simple task with minimal guidance.

## Phase 7 — Expand learning capabilities

**Goal:** Add capability in response to learning value and user testing.

Candidate features:

- [ ] Node discovery and Mesh Explorer blocks.
- [ ] Incoming-message event blocks.
- [ ] Controlled message-sending blocks.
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

- Do not add radio-transmission features before the read-only foundation is reliable.
- Do not confuse generated code with safely executable code.
- Prefer a small working feature over a large unfinished framework.
- Treat commands and events as separate interaction patterns.
- Prefer event-driven delivery over continuous polling for incoming messages.
- Validate architecture choices with prototypes before committing to detailed implementation.
- Keep the first release educational and deliberately limited.
- Update this roadmap when priorities or evidence change.
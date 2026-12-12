# MeshtasticBlockly — Roadmap

**Status:** Initial development roadmap  
**Approach:** Build and verify small increments. Keep the first release deliberately limited.

This roadmap describes a proposed sequence, not fixed dates. Each phase should produce something testable before the next phase expands the scope.

## Phase 0 — Repository and project foundation

**Goal:** Establish a clean, reproducible project structure.

- [x] Create the GitHub repository.
- [x] Create the initial repository folders: `frontend`, `backend`, `docs`, and `examples`.
- [x] Add an MIT licence.
- [ ] Add and review the project README.
- [ ] Move the existing Blockly TypeScript starter into `frontend/`.
- [ ] Ensure `node_modules/` and build output are excluded from Git.
- [ ] Confirm the frontend can be installed from its package files and started.
- [ ] Commit the initial working frontend.

**Exit criteria:** A fresh checkout can install frontend dependencies and start the Blockly application.

## Phase 1 — Blockly frontend baseline

**Goal:** Establish a stable visual programming environment.

- [x] Start from the official Blockly TypeScript starter.
- [x] Load a Blockly workspace and toolbox.
- [x] Register the initial example block and JavaScript generator.
- [x] Generate and display JavaScript from the workspace.
- [x] Save and restore workspace state.
- [x] Prevent automatic execution on workspace load or change.
- [ ] Review and tidy the starter UI.
- [ ] Add clear Run and Stop controls, initially without enabling unsafe execution.
- [ ] Define how program output and errors will be shown.

**Exit criteria:** Users can build, inspect, save, and restore a Blockly program without it executing unexpectedly.

## Phase 2 — Backend foundation

**Goal:** Create a separate Python backend with a clear API boundary.

- [ ] Establish the Python project and virtual environment.
- [ ] Add FastAPI and the required Meshtastic dependency.
- [ ] Implement `GET /health`.
- [ ] Define typed response schemas.
- [ ] Implement a thin Meshtastic adapter.
- [ ] Implement `GET /node/local`.
- [ ] Test connection, successful reads, missing values, and disconnection.
- [ ] Document how to start and test the backend.

**Exit criteria:** The backend can reliably report its health and return available local-node information from a connected supported device.

## Phase 3 — Frontend/backend integration

**Goal:** Make selected Meshtastic information available to Blockly programs.

- [ ] Add frontend API client functions.
- [ ] Define and test the frontend/backend data contract.
- [ ] Display backend and device connection status.
- [ ] Add initial read-only Meshtastic blocks.
- [ ] Read local-node information through the backend.
- [ ] Display results and errors in the application.
- [ ] Test with a real Meshtastic device.

**Exit criteria:** A Blockly program can request and display real local-node information through the backend.

## Phase 4 — Controlled program execution

**Goal:** Allow users to run programs deliberately and safely.

- [ ] Prototype execution in a Web Worker.
- [ ] Define the small set of capabilities available to generated programs.
- [ ] Implement a controlled bridge for approved backend operations.
- [ ] Implement Run and Stop behaviour.
- [ ] Add execution limits and cancellation.
- [ ] Handle program errors and backend failures.
- [ ] Test infinite loops and repeated operations.
- [ ] Verify that program execution does not freeze the UI.

**Exit criteria:** Supported programs can run and stop reliably without unrestricted access to browser or backend capabilities.

## Phase 5 — First beginner experience

**Goal:** Make the application understandable and rewarding for a new user.

- [ ] Create a short first-use path.
- [ ] Provide a simple example such as Radio Hello.
- [ ] Explain device connection status and common errors.
- [ ] Add useful block descriptions and labels.
- [ ] Test the experience with someone unfamiliar with Blockly and Meshtastic.
- [ ] Refine based on observed difficulties.

**Exit criteria:** A beginner can complete a simple task with minimal guidance.

## Phase 6 — Expand learning capabilities

**Goal:** Add capability in response to learning value and user testing.

Candidate features:

- [ ] Node discovery and Mesh Explorer blocks.
- [ ] Incoming-message events.
- [ ] Controlled message-sending blocks.
- [ ] Sensor and GPS information.
- [ ] Conditions, loops, and event-driven examples.
- [ ] Treasure Hunt or other mesh-based learning projects.
- [ ] Simulation mode for users without a radio device.

Each feature should have its own requirements, safety review, and acceptance criteria before implementation.

## Phase 7 — Packaging and wider use

**Goal:** Make the application practical to install and use beyond the development environment.

- [ ] Decide on the supported operating systems.
- [ ] Select an application packaging approach.
- [ ] Define installation and update behaviour.
- [ ] Document supported devices and connection methods.
- [ ] Test setup on a clean machine.
- [ ] Prepare user and contributor documentation.
- [ ] Review accessibility, reliability, and safety.

## Roadmap principles

- Do not add radio-transmission features before the read-only foundation is reliable.
- Do not confuse generated code with safely executable code.
- Prefer a small working feature over a large unfinished framework.
- Validate architecture choices with prototypes.
- Update this roadmap when priorities or evidence change.

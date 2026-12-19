# MeshtasticBlockly — Requirements

**Status:** First-release requirements
**Requirement identifiers:** `FR` = functional requirement; `NFR` = non-functional requirement.  
**Note:** Requirements marked as future or candidate capabilities are not part of the first release.

## 1. Scope

The initial product is a local application with a Blockly-based frontend and a Python/FastAPI backend. The backend communicates with a Meshtastic device through a replaceable adapter.

The application provides a visual programming environment where users can create and execute programs without needing prior knowledge of Python, serial communication or LoRa networking.

The first development milestone is a working visual programming environment with a deliberately limited execution model. Node information blocks are read-only. A separate controlled text-send block is available only through explicit program execution, with payload and rate limits; changing radio configuration is not supported.

The architecture must eventually support both:

- **Commands:** Operations explicitly requested by a running program.
- **Events:** Notifications originating independently of the program, such as an incoming Meshtastic message.

## 2. Functional requirements

### 2.1 Blockly workspace

- **FR-001** The application shall provide a visual programming workspace based on Blockly.
- **FR-002** Users shall be able to add, connect, move and remove blocks.
- **FR-003** The application shall provide a toolbox containing the blocks available to the user.
- **FR-004** The application shall generate JavaScript from the Blockly workspace.
- **FR-005** The application shall display generated code for inspection and learning.
- **FR-006** The application shall support saving and restoring a workspace.
- **FR-007** Workspace changes shall not automatically execute the generated program.

### 2.2 Program execution

- **FR-008** Users shall explicitly start a program using a Run action.
- **FR-009** Users shall be able to request that a running program stops.
- **FR-010** Program execution shall not make the user interface unresponsive.
- **FR-011** The execution environment shall expose only the capabilities required by supported blocks.
- **FR-012** The application shall provide execution feedback, including errors where practical.
- **FR-013** The execution design shall include controls against runaway programs, such as execution limits, cancellation and limits on repeated operations.
- **FR-014** Generated programs shall not receive unrestricted access to browser, operating-system or backend capabilities.
- **FR-026** The execution environment shall support asynchronous operations and allow a program to continue when the corresponding operation completes.
- **FR-027** Stopping a program shall cancel or safely disregard outstanding operations and event registrations associated with that program.
- **FR-028** The execution environment shall support programs that remain active while waiting for events, without continuously consuming execution resources.

### 2.3 Meshtastic integration

- **FR-015** The backend shall provide a health/status endpoint.
- **FR-016** The backend shall expose information about the connected local Meshtastic node.
- **FR-017** Node-information blocks shall be read-only; any message transmission shall use an explicit, controlled operation.
- **FR-018** Initial node information should include available local-node identity and basic metrics, such as battery level, voltage, channel utilisation and uptime, where the connected device/library makes those values available.
- **FR-019** The backend shall report unavailable or unknown values honestly rather than inventing defaults.
- **FR-020** The application shall communicate with the backend through a documented interface.
- **FR-021** The design shall allow the radio connection mechanism to change without requiring a redesign of the Blockly workspace.

### 2.4 Communication and feedback

- **FR-022** The frontend and backend shall communicate through a defined API.
- **FR-023** REST shall be used for request/response operations.
- **FR-024** WebSocket shall provide asynchronous event delivery from the backend to the frontend.
- **FR-025** Connection failures and unavailable devices shall be communicated clearly to the user.
- **FR-029** The application shall distinguish between commands requested by a program and events originating independently of the program.
- **FR-030** The backend shall translate device/library events into application-level event models before distributing them to the frontend.
- **FR-031** The frontend shall validate received events before making them available to the execution environment.
- **FR-032** The event mechanism shall support registration and removal of program event handlers.
- **FR-033** Events shall be delivered to the appropriate registered program handlers.
- **FR-034** Event payloads shall use defined application-level data structures rather than exposing raw Meshtastic library objects to generated programs.
- **FR-035** A user shall explicitly run a program to transmit a text message; the backend shall reject empty messages, messages over 200 UTF-8 bytes and transmissions more frequent than once per second.
- **FR-036** Incoming text-message programs shall be able to access the message text, sender ID, sender node number, channel, SNR, RSSI, hop limit and packet ID when provided by the radio; unavailable optional metadata shall remain unavailable rather than being fabricated.
- **FR-037** Blockly programs shall be able to use a Boolean backend-availability check in conditions; a healthy backend response shall return `true`, and an unavailable or invalid response shall return `false`. This check shall not imply that a Meshtastic radio is connected.
- **FR-038** The repository shall provide loadable example projects and beginner-facing instructions for starting the application, loading a project, running it and understanding connection status and common errors.

### 2.5 Remaining candidate capabilities

The following candidates are not yet part of the current prototype:

- Persistent event handlers for incoming messages.
- Discovering and exploring other nodes.
- Additional message-sending controls and feedback beyond the initial limited text-send block.
- Working with sensor and GPS data.
- Event-driven programs and simple game logic.
- A simulation mode that allows learning without a physical radio.

Each capability should have its own requirements and acceptance criteria before implementation.

## 3. Non-functional requirements

- **NFR-001 — Usability:** The interface should be understandable to beginners and avoid requiring command-line or programming knowledge during normal use.
- **NFR-002 — Responsiveness:** Program execution and backend communication must not freeze the user interface.
- **NFR-003 — Safety:** Programs must operate within an explicitly limited set of capabilities.
- **NFR-004 — Reliability:** Device disconnection, invalid data and backend errors must be handled without crashing the application.
- **NFR-005 — Local-first:** The initial application should operate locally without requiring a cloud service.
- **NFR-006 — Maintainability:** Frontend, backend services and radio-specific code should have clear responsibilities and interfaces.
- **NFR-007 — Portability:** Avoid unnecessary assumptions about one specific Meshtastic device or connection method.
- **NFR-008 — Traceability:** Requirements and significant design decisions should be documented and updated as the project evolves.
- **NFR-009 — Event handling:** Event delivery should not depend on continuous polling by Blockly programs.
- **NFR-010 — Event reliability:** The event mechanism should handle disconnections, delayed processing and excessive event rates in a controlled manner. Buffering, overflow and replay policies shall be determined through prototyping.

## 4. Initial acceptance criteria

The first usable prototype should demonstrate that:

1. The frontend starts locally and displays a Blockly workspace.
2. A user can create a small block program.
3. Generated JavaScript is displayed but is not executed automatically.
4. A user can explicitly run and stop a supported program.
5. The execution environment can handle a runaway program without making the interface unresponsive.
6. The backend can report its health.
7. The backend can connect to a supported Meshtastic serial device and return local-node information.
8. The frontend can request and display selected local-node information through the backend.
9. A disconnected device or unavailable backend produces a comprehensible error rather than an application crash.
10. A text message can be transmitted only through an explicit send block and Run action, within backend-enforced payload and rate limits; no block can change radio configuration.
11. A running program can wait for an incoming text message and access its text and available packet metadata through the message-packet and field-selector blocks.
12. A Blockly program can use the backend-availability Boolean block in a condition to decide whether to proceed with backend operations.
13. A beginner can follow the example guide to load and run a provided project and find guidance for connection failures and message-sending safety.

Event delivery and event-driven Blockly programs are not required to pass this initial acceptance milestone.

## 5. Future event-driven acceptance criteria

Before incoming-message blocks are considered complete, the application should demonstrate that:

1. The backend can receive a simulated event independently of a Blockly program.
2. The backend can publish the event through its event mechanism.
3. The frontend receives the event through WebSocket.
4. A running Blockly program can register an event handler.
5. The appropriate handler executes when its event arrives.
6. The program can remain active while waiting for events.
7. Stopping the program prevents further execution of its registered handlers.
8. Disconnection and reconnection do not cause uncontrolled event delivery or duplicate handler execution.

These criteria should initially be tested using simulated events, before integrating a real Meshtastic radio.

## 6. Requirement status

Requirements are working statements. They should be reviewed as implementation and testing reveal more about the user experience, Blockly capabilities and Meshtastic library behaviour.

Not all requirements are intended for the first release. Their implementation priority is determined by the roadmap.
# MeshtasticBlockly — Requirements

**Status:** Initial working requirements  
**Requirement identifiers:** `FR` = functional requirement; `NFR` = non-functional requirement.  
**Note:** Requirements will be refined as the prototype develops.

## 1. Scope

The initial product is a local application with a Blockly-based frontend and a Python/FastAPI backend. The backend communicates with a Meshtastic device through a replaceable adapter.

The first development milestone is a working visual programming environment with a safe, deliberately limited execution model. Initial Meshtastic functionality should be read-only.

## 2. Functional requirements

### 2.1 Blockly workspace

- **FR-001** The application shall provide a visual programming workspace based on Blockly.
- **FR-002** Users shall be able to add, connect, move, and remove blocks.
- **FR-003** The application shall provide a toolbox containing the blocks available to the user.
- **FR-004** The application shall generate JavaScript from the Blockly workspace.
- **FR-005** The application shall display generated code for inspection and learning.
- **FR-006** The application shall support saving and restoring a workspace.
- **FR-007** Workspace changes shall not automatically execute the generated program.

### 2.2 Program execution

- **FR-008** Users shall explicitly start a program using a Run action.
- **FR-009** Users shall be able to request that a running program stops.
- **FR-010** Program execution shall not block the main user-interface thread.
- **FR-011** The execution environment shall expose only the capabilities required by supported blocks.
- **FR-012** The application shall provide execution feedback, including errors where practical.
- **FR-013** The execution design shall include controls against runaway programs, such as execution limits, cancellation, and limits on repeated operations.
- **FR-014** Generated programs shall not receive unrestricted access to browser, operating-system, or backend capabilities.

### 2.3 Meshtastic integration

- **FR-015** The backend shall provide a health/status endpoint.
- **FR-016** The backend shall expose information about the connected local Meshtastic node.
- **FR-017** The initial Meshtastic blocks shall be read-only.
- **FR-018** Initial node information should include available local-node identity and basic metrics, such as battery level, voltage, channel utilisation, and uptime, where the connected device/library makes those values available.
- **FR-019** The backend shall report unavailable or unknown values honestly rather than inventing defaults.
- **FR-020** The application shall communicate with the backend through a documented interface.
- **FR-021** The design shall allow the radio connection mechanism to change without requiring a redesign of the Blockly workspace.

### 2.4 Communication and feedback

- **FR-022** The frontend and backend shall communicate through a defined API.
- **FR-023** REST shall be used for request/response operations.
- **FR-024** WebSocket communication may be used for asynchronous updates or events where it provides a clear benefit.
- **FR-025** Connection failures and unavailable devices shall be communicated clearly to the user.

### 2.5 Future capabilities

The following are candidate capabilities and are not part of the initial read-only milestone:

- Receiving and handling incoming messages.
- Discovering and exploring other nodes.
- Sending messages through controlled blocks.
- Working with sensor and GPS data.
- Event-driven programs and simple game logic.
- A simulation mode that allows learning without a physical radio.

## 3. Non-functional requirements

- **NFR-001 — Usability:** The interface should be understandable to beginners and avoid requiring command-line or programming knowledge during normal use.
- **NFR-002 — Responsiveness:** Program execution and backend communication must not freeze the user interface.
- **NFR-003 — Safety:** Programs must operate within an explicitly limited set of capabilities.
- **NFR-004 — Reliability:** Device disconnection, invalid data, and backend errors must be handled without crashing the application.
- **NFR-005 — Local-first:** The initial application should operate locally without requiring a cloud service.
- **NFR-006 — Maintainability:** Frontend, backend services, and radio-specific code should have clear responsibilities and interfaces.
- **NFR-007 — Portability:** Avoid unnecessary assumptions about one specific Meshtastic device or connection method.
- **NFR-008 — Traceability:** Requirements and significant design decisions should be documented and updated as the project evolves.

## 4. Initial acceptance criteria

The first usable prototype should demonstrate that:

1. The frontend starts locally and displays a Blockly workspace.
2. A user can create a small block program.
3. Generated JavaScript is displayed but is not executed automatically.
4. A user can explicitly run and stop a supported program.
5. The backend can report its health.
6. The backend can connect to a supported Meshtastic serial device and return local-node information.
7. The frontend can request and display selected local-node information through the backend.
8. A disconnected device or unavailable backend produces a comprehensible error rather than an application crash.
9. No initial block can send a radio message or change radio configuration.

## 5. Requirement status

Requirements are working statements. They should be reviewed as implementation and testing reveal more about the user experience, Blockly capabilities, and Meshtastic library behaviour.

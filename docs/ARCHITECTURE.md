# MeshtasticBlockly — Architecture

**Status:** Implemented architecture for the first release, with future areas noted
**Technology direction:** TypeScript + Blockly frontend; Python + FastAPI backend.

## 1. Architectural overview

MeshtasticBlockly is a local application divided into four logical areas:

1. **Frontend** — Blockly workspace, user interface, project handling and program execution.
2. **Execution environment** — controlled execution of Blockly-generated programs and management of program lifecycle.
3. **Backend** — application API, services, event handling and coordination between the frontend and device integration.
4. **Meshtastic integration** — an adapter responsible for communicating with the Meshtastic device and Python library.

The frontend should not communicate directly with the radio. Radio access is owned by the backend.

The architecture must support both request-driven operations and asynchronous events.

For example:

- A program requests local-node information.
- A Meshtastic message arrives independently of the program requesting it.

These are different interaction patterns and must be handled accordingly.

## 2. Technology

| Area | Initial choice | Responsibility |
|---|---|---|
| Frontend language | TypeScript | Application and UI implementation |
| Visual programming | Blockly | Workspace, blocks and block definitions |
| Code generation | Blockly JavaScript generator | Generate JavaScript from blocks |
| Program execution | JS-Interpreter | Controlled execution of generated JavaScript |
| Backend language | Python | Backend implementation |
| API framework | FastAPI | HTTP API and WebSocket support |
| Radio integration | Python Meshtastic library | Device communication |
| Request/response communication | REST | Frontend requests and backend responses |
| Event communication | WebSocket | Asynchronous backend-to-frontend events |

These are current project choices, not a claim that every implementation detail has been finalised.

## 3. Logical components

### 3.1 Frontend

The frontend is responsible for:

- Displaying the Blockly workspace and toolbox.
- Registering custom blocks and their JavaScript generators.
- Generating and displaying JavaScript.
- Saving and restoring workspace state.
- Providing Run and Stop controls.
- Presenting device status, program output and errors.
- Communicating with the backend through approved interfaces.
- Receiving and distributing backend events to the execution environment.

The frontend should remain independent of radio-specific implementation details.

Generated code must not be executed automatically when the workspace changes.

### 3.2 Execution environment

Blockly-generated JavaScript is executed using JS-Interpreter.

The interpreter provides a controlled execution environment in which only explicitly approved application functions are exposed to generated programs.

Current implementation includes:

- Explicit Run and Stop controls.
- Step-based execution.
- Execution limits.
- Yielding between execution batches to keep the interface responsive.
- An initial application function for displaying output.

The execution environment is not a complete security sandbox. It must not be treated as one.

The design must consider:

- Which APIs and functions a program can access.
- How backend operations are exposed to the program.
- Asynchronous operations and their results.
- Event registration and event delivery.
- Program lifecycle when waiting for events.
- Execution time and iteration limits.
- Cancellation and reliable Stop behaviour.
- Limits on the frequency of radio-related operations.
- Validation of requests before they reach the backend.

Do not use unrestricted `eval()` on the main UI thread as the program execution mechanism.

A future Web Worker may be considered if additional responsiveness or isolation is needed, but it is not part of the current implementation.

### 3.3 Backend API and application services

FastAPI provides the boundary between the frontend and device integration.

Responsibilities include:

- Report backend health.
- Report connection state.
- Return local-node information.
- Validate requests and return structured responses.
- Handle device/library errors and disconnections.
- Receive and distribute events from the Meshtastic integration.
- Provide a consistent application-level interface to the frontend.

The API should expose application-level operations rather than leaking serial-library implementation details into the frontend.

The backend should distinguish between:

**Request/response operations**

A frontend or running program requests an operation and receives a response.

Examples:
- Get backend status.
- Get local-node information.
- Get node information.

**Event delivery**

The backend notifies the frontend that something has happened.

Examples:
- A Meshtastic message has been received.
- A node has been detected.
- The device connection has changed.

### 3.4 Event broker

Meshtastic is an event-driven system. Incoming messages and other device events can occur independently of the Blockly program's execution sequence.

The backend therefore needs an event-handling component.

The proposed event flow is:

1. The Meshtastic adapter receives an event from the device/library.
2. The adapter translates it into an application-level event.
3. The event is published to a central backend event broker.
4. The broker distributes the event to connected frontend clients.
5. The frontend receives the event through WebSocket.
6. The execution environment dispatches the event to the appropriate registered Blockly program handler.

The event broker should separate radio-specific callbacks from frontend communication.

An initial in-memory event queue or broker is sufficient for a prototype. Whether it requires buffering, per-client queues, persistence or replay should be decided through implementation and testing.

The design should eventually consider:

- What happens when no frontend client is connected.
- What happens when events arrive faster than they can be processed.
- How disconnected clients recover.
- Whether events should be discarded, buffered or replayed.
- How event types and payloads are defined and validated.

### 3.5 Meshtastic adapter

The adapter owns the details of communicating with the Meshtastic Python library and connected device.

Its responsibilities include:

- Establishing and managing the device connection.
- Reading local-node information.
- Receiving messages and other device events.
- Translating library/device data into application response models and event models.
- Handling connection loss and errors.
- Keeping radio-specific implementation details out of higher-level services.

The adapter should be replaceable so that future connection methods can be introduced without changing the Blockly block model.

## 4. High-level interaction

```text
+------------------------------------------------+
|                    FRONTEND                    |
|                                                |
|  Blockly Workspace        User Interface       |
|  Block Generators         Output / Status       |
|         |                                      |
|  Controlled Execution Environment              |
|  JS-Interpreter                                |
|         |                                      |
|  Program API / Event Handlers                   |
|         |                                      |
|  REST Client              WebSocket Client      |
+----------|---------------------|---------------+
           |                     ^
           | REST requests       | Events
           v                     |
+----------|---------------------|---------------+
|                    BACKEND                     |
|                                                |
|  FastAPI                                       |
|     |                                          |
|  Application Services                          |
|     |                                          |
|  Event Broker / Queue -------------------------+
|     ^
|     |
|  Meshtastic Adapter
+-----|------------------------------------------+
      |
      v
 Meshtastic Python Library
      |
      v
+------------------------------------------------+
|              Meshtastic Radio                 |
+------------------------------------------------+
```

The diagram represents the intended logical architecture. It does not imply that all components have been implemented.

## 5. Initial API direction

The following endpoints reflect the current prototype direction.

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| `GET` | `/health` | Backend health | Implemented |
| `GET` | `/node/local` | Local-node information | Implemented |
| `POST` | `/node/local/message` | Send a limited text message | Implemented with backend validation |
| `WS` | `/ws/messages` | Incoming text-message events with packet metadata | Implemented |

Exact paths, connection handling and response schemas should be confirmed during implementation.

The frontend should use typed response and event models and handle missing or unavailable values explicitly.

## 6. Commands and events

The architecture distinguishes between commands and events.

### 6.1 Commands

Commands are initiated by the program or frontend.

Example:

```text
Blockly program
      |
      v
Get backend status
      |
      v
REST request
      |
      v
FastAPI
      |
      v
Response
      |
      v
Blockly program continues
```

Commands follow a request/response pattern.

The program waits for the response before continuing with the next dependent operation.

### 6.2 Events

Events originate independently of the running program.

Example:

```text
Meshtastic radio
      |
      v
Message received
      |
      v
Backend event broker
      |
      v
WebSocket
      |
      v
Frontend event client
      |
      v
Registered Blockly event handler
      |
      v
Program response
```

Events follow a publish/subscribe pattern.

The program registers interest in an event, rather than continuously polling the radio for new messages.

### 6.3 Blockly event handling

A future Blockly block may look conceptually like:

**When a message is received**

```text
When a message is received
    |
    +-- Add text: message contents
    |
    +-- ...
```

This is an event handler rather than an ordinary sequential block.

The execution environment must therefore support a program that can remain active while waiting for events.

The exact Blockly block structure, event registration mechanism and interpreter dispatch model remain open design decisions.

## 7. Data and execution flow

### Reading local-node information

1. The user places a local-node information block in the workspace.
2. The Blockly generator creates the corresponding program operation.
3. The user explicitly runs the program.
4. The execution environment requests the operation through its approved application interface.
5. The frontend calls the relevant backend API.
6. The backend service uses the Meshtastic adapter.
7. The adapter obtains available information from the device/library.
8. The backend returns a structured response.
9. The execution environment makes the result available to the program.
10. The UI displays the result.

### Receiving a Meshtastic message

1. A message arrives at the Meshtastic device.
2. The Meshtastic library reports the message to the adapter.
3. The adapter translates it into an application-level event.
4. The event is published to the backend event broker.
5. The backend delivers the event through the WebSocket connection.
6. The frontend validates the event and queues the structured message packet.
7. `Wait for next text message` resumes with its text, or `Wait for next message packet` returns the packet for field selection.
8. The Blockly program can use or display the text and available packet metadata.

The current packet fields are text, sender ID, sender node number, channel,
SNR, RSSI, hop limit and packet ID. Radio-provided metadata may be unavailable.

The current receive blocks wait for one message as a value. The packet block
returns a structured value, and a field-selector block exposes individual
fields. Persistent event-handler blocks, including registration and removal
of multiple handlers, remain future work.

The event flow must not depend on the Blockly program continuously polling the radio.

## 8. Safety boundaries

Node information remains read-only. The explicit `Send text message` block
transmits only when the user runs the program. The backend rejects blank
messages, messages over 200 UTF-8 bytes, and sends more frequent than once per
second. Radio configuration is not exposed.

Future operations that transmit messages or alter device configuration require explicit design work, including:

- A restricted set of permitted operations.
- Validation of message content and operation parameters.
- Rate limits and sensible usage limits.
- Clear user feedback before or during consequential actions.
- Appropriate handling of errors and device availability.
- Cancellation of pending operations when a program is stopped.

Do not expose the Meshtastic library or unrestricted backend access directly to generated JavaScript.

The backend remains responsible for validating all operations, regardless of frontend restrictions.

## 9. Repository structure

The current repository layout is:

```text
MeshtasticBlockly/
├── backend/
│   └── app/
├── docs/
├── examples/
├── frontend/
├── .gitignore
├── LICENSE
└── README.md
```

The frontend and backend are separate parts of one repository. The frontend should not depend on the existing MeshAI project at runtime.

As the implementation grows, additional folders and files can be introduced where they provide clear separation of responsibility.

## 10. Current implementation status

| Component | Status |
|---|---|
| Blockly workspace and toolbox | Implemented |
| JavaScript code generation | Implemented |
| Workspace save/load | Implemented |
| Controlled execution using JS-Interpreter | Implemented |
| Run and Stop controls | Implemented |
| Execution step limits | Implemented |
| FastAPI backend foundation | Implemented |
| Backend health endpoint | Implemented |
| Blockly backend-availability Boolean block | Implemented; reports backend health, not radio connection state |
| Local-node API | Implemented |
| Meshtastic adapter | Implemented |
| Controlled outgoing text-message block | Implemented |
| Incoming text-message block | Implemented |
| Incoming message packet and metadata blocks | Implemented |
| Loadable Blockly example projects | Three projects in `examples/`, with a usage guide |
| Backend message event distribution | Implemented |
| WebSocket message delivery | Implemented |
| Blockly event-handler registration | Not implemented; the current block waits for one message as a value |
| Simulation mode | Planned |

This table should be updated as implementation progresses.

## 11. Decisions still open

The following should be decided through prototypes rather than assumed:

- The final application name and user-interface branding.
- The frontend build and packaging approach.
- The exact execution-to-API bridge.
- The execution model for long-running programs and event handlers.
- The event broker's queue and delivery behaviour.
- The precise API schemas and WebSocket event model.
- How event subscriptions are registered and removed.
- How programs behave when the backend disconnects.
- How projects are stored and shared.
- How simulation mode will work.
- How the application will be packaged for non-developer users.
- Which operating systems and connection methods are supported in the first release.
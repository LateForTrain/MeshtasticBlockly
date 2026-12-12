# MeshtasticBlockly — Architecture

**Status:** Initial proposed architecture  
**Technology direction:** TypeScript + Blockly frontend; Python + FastAPI backend.

## 1. Architectural overview

MeshtasticBlockly is a local application divided into three main areas:

1. **Frontend** — Blockly workspace, user interface, project handling, and controlled program execution.
2. **Backend** — application API, services, validation, and coordination of requests from the frontend.
3. **Meshtastic integration** — an adapter responsible for communicating with the Meshtastic device/library.

The frontend should not communicate directly with the radio. Radio access is owned by the backend.

## 2. Proposed technology

| Area | Initial choice | Responsibility |
|---|---|---|
| Frontend language | TypeScript | Application and UI implementation |
| Visual programming | Blockly | Workspace, blocks, and block definitions |
| Code generation | Blockly JavaScript generator | Generate JavaScript from blocks |
| Backend language | Python | Backend implementation |
| API framework | FastAPI | HTTP API and WebSocket support |
| Radio integration | Python Meshtastic library | Device communication |
| API style | REST initially; WebSocket where useful | Frontend/backend communication |

These are current project choices, not a claim that every implementation detail has been finalised.

## 3. Logical components

### 3.1 Frontend

The frontend is responsible for:

- Displaying the Blockly workspace and toolbox.
- Registering custom blocks and their JavaScript generators.
- Generating and displaying JavaScript.
- Saving and restoring workspace state.
- Providing Run and Stop controls.
- Presenting device status, program output, and errors.
- Calling backend API operations.

Generated code must not be executed automatically when the workspace changes.

### 3.2 Execution environment

Blockly-generated JavaScript will eventually be executed in a controlled environment separate from the main UI thread, with a Web Worker being the initial candidate.

A Web Worker is a responsiveness and isolation mechanism; it is **not by itself a complete security sandbox**. The design must also consider:

- Which APIs and functions the program can access.
- How backend operations are exposed to the program.
- Execution time and iteration limits.
- Cancellation and reliable Stop behaviour.
- Limits on the frequency of radio-related operations.
- Validation of requests before they reach the backend.

Do not use unrestricted `eval()` on the main UI thread as the program execution mechanism.

### 3.3 Backend API

FastAPI provides the boundary between the frontend and device integration.

Initial responsibilities:

- Report backend health.
- Report connection state.
- Return local-node information.
- Validate requests and return structured responses.
- Handle device/library errors and disconnections.
- Provide a foundation for future event delivery.

The API should expose application-level operations rather than leaking serial-library implementation details into the frontend.

### 3.4 Meshtastic adapter

The adapter owns the details of communicating with the Meshtastic Python library and connected device.

Its responsibilities include:

- Establishing and managing the device connection.
- Reading local-node information.
- Translating library/device data into application response models.
- Handling connection loss and errors.
- Keeping radio-specific implementation details out of higher-level services.

The adapter should be replaceable so that future connection methods can be introduced without changing the Blockly block model.

## 4. High-level interaction

```text
+--------------------------------------+
|              Frontend                |
|                                      |
|  Blockly Workspace  |  Run / Stop    |
|  Block Generators   |  Output / UI   |
|          |              |            |
|          +------  ------+            |
|                 |                    |
|       Controlled Execution           |
|       (Worker candidate)              |
+-----------------|--------------------+
                  |
             REST / WebSocket
                  |
+-----------------|--------------------+
|               Backend                |
|                                      |
|  FastAPI endpoints                   |
|          |                           |
|  Application services                |
|          |                           |
|  Meshtastic adapter                   |
+-----------------|--------------------+
                  |
          Meshtastic Python library
                  |
+-----------------|--------------------+
|        Meshtastic radio device       |
+--------------------------------------+
```

## 5. Initial API direction

The following endpoints reflect the current prototype direction. Exact paths and response schemas should be confirmed in implementation.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Backend health and connection status |
| `GET` | `/node/local` | Local-node information |

The frontend should use typed response models and handle missing or unavailable values explicitly.

## 6. Data and execution flow

### Reading local-node information

1. The user places a local-node information block in the workspace.
2. The Blockly generator creates the corresponding program operation.
3. The user explicitly runs the program.
4. The controlled execution environment requests the required operation through the frontend's approved interface.
5. The frontend calls the relevant backend API.
6. The backend service uses the Meshtastic adapter.
7. The adapter obtains available information from the device/library.
8. The backend returns a structured response.
9. The frontend execution environment makes the result available to the program.
10. The UI displays the result.

The exact execution-to-API bridge is an implementation decision still to be finalised.

## 7. Safety boundaries

The initial release should be read-only.

Future operations that transmit messages or alter device configuration require explicit design work, including:

- A restricted set of permitted operations.
- Validation of message content and operation parameters.
- Rate limits and sensible usage limits.
- Clear user feedback before or during consequential actions.
- Appropriate handling of errors and device availability.

Do not expose the Meshtastic library or unrestricted backend access directly to generated JavaScript.

## 8. Repository structure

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

## 9. Decisions still open

The following should be decided through prototypes rather than assumed:

- The final application name and user-interface branding.
- The frontend build and packaging approach.
- The exact execution bridge between Blockly programs and backend operations.
- The precise API schemas and WebSocket event model.
- How projects are stored and shared.
- How simulation mode will work.
- How the application will be packaged for non-developer users.
- Which operating systems and connection methods are supported in the first release.

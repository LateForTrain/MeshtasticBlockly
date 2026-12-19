# MeshtasticBlockly

MeshtasticBlockly is a local visual programming application for experimenting
with Meshtastic devices. It combines a TypeScript/Blockly interface with a
Python FastAPI backend that can read local-node information and transmit
controlled text messages.

## First release capabilities

- Build Blockly programs with Logic, Loops, Math, Text, Lists, Variables and
  Functions blocks.
- Run, pause, stop and save or load a workspace.
- Inspect generated JavaScript.
- Read local Meshtastic node name, ID, hardware and available metrics.
- Check backend availability in a Blockly condition before running other
  operations.
- Wait for the next incoming text message.
- Wait for a message packet and inspect its text, sender, channel, SNR, RSSI,
  hop limit and packet ID.
- Send text messages from an explicitly-run program.
- Use the backend while no radio is connected; radio-dependent operations report
  that the device is unavailable.

The first release is educational and deliberately limited. It does not expose
radio configuration, node discovery or persistent Blockly event handlers.

## Requirements

- Windows 10 or 11
- [Node.js](https://nodejs.org/) with npm
- [Python](https://www.python.org/) 3.10 or later
- A Meshtastic device connected through USB serial

## Quick start

From a Windows Command Prompt in the repository root:

```bat
setup.bat
start.bat
```

`setup.bat` creates the Python virtual environment and installs frontend and
backend dependencies. `start.bat` opens the frontend and backend services.

Open:

- Application: <http://localhost:8080>
- Backend health: <http://127.0.0.1:8000/health>
- API documentation: <http://127.0.0.1:8000/docs>

Press `Ctrl+C` in each service window to stop the application.

## Manual setup

### Backend

```bat
cd backend
setup.bat
start.bat
```

The backend listens at <http://127.0.0.1:8000>. It can be started and queried
without a radio; `GET /health` does not require a Meshtastic connection.

Useful API routes:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/health` | Backend status |
| `GET` | `/node/local` | Local-node information |
| `GET` | `/node/local/field?field_name=voltage` | One whitelisted node field |
| `GET` | `/node/local/longname` | Local-node long name |
| `GET` | `/node/local/shortname` | Local-node short name |
| `GET` | `/node/local/id` | Local-node ID |
| `POST` | `/node/local/message` | Send text from the connected node |
| `WS` | `/ws/messages` | Incoming text-message events, including available sender and packet metadata |

### Frontend

In a separate Command Prompt:

```bat
cd frontend
setup.bat
start.bat
```

The development server opens <http://localhost:8080>.

To create a production bundle:

```bat
cd frontend
npm run build
```

The bundle is written to `frontend\dist`.

## Your first program

1. Start the backend and frontend.
2. Open the application.
3. From **Meshtastic**, add **Get local node information** to the workspace.
4. Connect an **Add text** block that receives or combines the node value.
5. Click **Run**.
6. Read the result in the **Output** panel.

Adding the **Send text message** block does not send immediately. The program
must be run, and the backend applies these limits:

- The message must contain visible text.
- The message is limited to 200 UTF-8 bytes.
- One message may be sent per second.

## Example projects

Load the ready-made projects in [`examples/`](examples/) using the application's
**Load** button. The [example guide](examples/how_to_use.md) explains what each
project does, how to run it, and how to avoid sending a message unintentionally.

## Troubleshooting

- **The device is not found:** Verify that Windows shows the radio, close other
  Meshtastic/serial applications.
- **The backend is running but node information is unavailable:** Open
  <http://127.0.0.1:8000/node/local>. A structured response should explain
  whether the device is disconnected or the read failed.
- **The frontend cannot reach the backend:** Ensure the backend is listening on
  port `8000` and that no firewall rule is blocking local connections.
- **The application starts but port 8080 is busy:** Stop the process using that
  port or adjust the webpack configuration.

## Development checks

Frontend:

```bat
cd frontend
npm run build
npm test
```

The frontend `npm test` command is currently a placeholder.

Backend:

```bat
cd backend
.venv\Scripts\python.exe -m unittest discover -s tests
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Roadmap](docs/ROADMAP.md)
- [Project vision](docs/VISION.md)

## License

MeshtasticBlockly is released under the [MIT License](LICENSE).

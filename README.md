# MeshtasticBlockly
MeshtasticBlockly is a local Blockly application for building and running
Meshtastic programs. The frontend is a TypeScript/Blockly application, and the
Python FastAPI backend reports health and local-node information. An explicit
send-text block can transmit a message when a program is run; sending is limited
to 200 UTF-8 bytes and one message per second.
## Prerequisites
- Node.js and npm
- Python 3.10 or later
- Windows for the provided `setup.bat` and `start.bat` scripts
- A Meshtastic device for local-node information (the backend currently expects
  the Windows serial port `COM3`)
The backend starts without a radio and can still serve `/health`. Radio-backed
requests return a structured disconnected response when no supported device is
available.
## Run locally
Start the backend first:
```bat
cd backend
setup.bat
start.bat
```
`setup.bat` creates `backend\.venv` and installs
`backend/requirements.txt`. `start.bat` starts Uvicorn on
`http://127.0.0.1:8000` with automatic reload.
The backend endpoints are:
- `GET http://127.0.0.1:8000/health`
- `GET http://127.0.0.1:8000/node/local`
- `GET http://127.0.0.1:8000/node/local/field?field_name=voltage`
- `POST http://127.0.0.1:8000/node/local/message` (send a text message)
- API documentation: `http://127.0.0.1:8000/docs`
In a separate terminal, start the frontend:
```bat
cd frontend
npm install
npm start
```
The webpack development server opens the application at
`http://localhost:8080` (the backend CORS configuration allows both
`localhost:8080` and `127.0.0.1:8080`). A message-sending block transmits over
the connected radio only after you explicitly run the program.
To create a production frontend bundle instead:
```bat
cd frontend
npm run build
```
The bundle is written to `frontend\dist`.
## Development checks
The frontend currently has no automated test suite. You can verify the build with:
```bat
cd frontend
npm run build
npm test
```
`npm test` is a placeholder that exits successfully and reports that no test is
configured. Run the backend unit tests with:
```bat
cd backend
python -m unittest discover -s tests
```

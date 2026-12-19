# How to use the example projects

These projects are Blockly workspaces saved as JSON. They are starting points:
load one, inspect its blocks, and change it to try your own ideas.

## Before you start

1. In a Windows Command Prompt at the repository root, run `setup.bat` once.
2. Run `start.bat` and wait for both the frontend and backend to start.
3. Open <http://localhost:8080>.
4. If you have a Meshtastic radio, connect it by USB. The backend asks the
   Meshtastic library to detect an active serial connection automatically;
   close other programs that may already be using the radio.

The backend health check only confirms that the backend service is running. It
does not confirm that a radio is connected. The **Get local node information**
block returns connection information as well as available node data.

## Load and run a project

1. Click **Load** in the application toolbar.
2. Open the repository's `examples` folder and select a project JSON file below.
3. Loading replaces the current workspace. Save your work first if you want to
   keep it.
4. Read the notes for that project, then click **Run**.
5. Watch the **Output** panel for results and errors. Click **Stop** to end a
   program, including one waiting for a message.

## Example projects

### `meshtastic_project_simple_receive.json`

Displays backend and local-node information, then waits for one incoming text
message packet and displays the packet data. It does not send a message. The
program waits until a new message arrives; click **Stop** if you want to stop
waiting.

### `meshtastic_project_simple_send.json`

Displays backend and local-node information, then sends the text **Test
message** when the program runs. Change the text block to edit the message.
This project transmits over the connected radio, so only run it when you intend
to send that message.

### `meshtastic_project_complex.json`

Demonstrates a backend-availability check, local-node information, a received
packet, and displaying its fields, including sender, channel, SNR and RSSI.
It also sends **Hallo from MeshtasticBlockly** after receiving a packet when
the `Send` variable is true.

**Important:** This project sets both `Listen` and `Send` to true when it runs.
If you do not want it to transmit, change the Boolean value in the block that
sets `Send` to false before running it. Set `Listen` to false if you do not
want it to wait for an incoming message. The packet-printing function displays
values in sequence; some radio metadata may be unavailable.

## Useful blocks and connection checks

- **Get backend status** prints the backend's status as text.
- **Backend is available?** returns true or false and can be used in an `if`
  block. A true result means the backend health endpoint responded correctly;
  it does not mean the radio is connected.
- **Wait for next text message** returns just the message text.
- **Wait for next message packet** returns the packet, which can be connected
  to **message packet [field]** to select text, sender ID, sender node number,
  channel, SNR, RSSI, hop limit or packet ID.
- SNR and RSSI are radio-reported metadata. They may be missing from a packet.

## Sending limits

The backend rejects blank messages, messages over 200 UTF-8 bytes, and sends
that occur less than one second after the previous send. Sending is deliberate:
a **Send text message** block transmits when you click **Run** and the program
reaches that block.

## Troubleshooting

- **Backend unavailable:** Make sure `start.bat` is running and open
  <http://127.0.0.1:8000/health>. The response should report `"status": "ok"`.
- **Backend is available but the radio is disconnected:** Check that Windows
  recognizes the USB-connected radio and close Meshtastic or other serial
  applications that may already have the device open.
- **No message appears:** The receive examples wait for a new incoming text
  message while they are running. Confirm the radio is connected and another
  Meshtastic node sends a text message.
- **A send fails:** Confirm the radio is connected, the message is not blank or
  over the byte limit, and at least one second has passed since the previous
  send.
- **A project does not load:** Select one of the JSON project files in this
  folder. If loading fails, the current workspace is preserved; check the
  Output panel for the error.


/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from 'blockly';
import Interpreter from 'js-interpreter';
import {blocks} from './blocks/text';
import {forBlock} from './generators/javascript';
import {javascriptGenerator} from 'blockly/javascript';
import {exportWorkspace, importWorkspace, save, load} from './serialization';
import {toolbox} from './toolbox';
import './index.css';

Blockly.common.defineBlocks(blocks);
Object.assign(javascriptGenerator.forBlock, forBlock);

const blocklyDiv = document.getElementById('blocklyDiv');
const codeElement = document.getElementById('generatedCode');
const codePane = document.getElementById('codePane');
const codeToggleButton = document.getElementById('codeToggleButton');
const saveButton = document.getElementById('saveButton');
const loadButton = document.getElementById('loadButton');
const loadInput = document.getElementById('loadInput') as HTMLInputElement | null;
const runButton = document.getElementById('runButton') as HTMLButtonElement | null;
const stopButton = document.getElementById('stopButton') as HTMLButtonElement | null;
const pauseButton = document.getElementById('pauseButton') as HTMLButtonElement | null;
const outputElement = document.getElementById('output');

if (!blocklyDiv || !codeElement || !codePane || !codeToggleButton ||
    !saveButton || !loadButton || !loadInput || !runButton || !stopButton ||
    !pauseButton || !outputElement) {
  throw new Error('One or more required UI elements are missing from index.html');
}

const ws = Blockly.inject(blocklyDiv, {toolbox});

// Execution limits.
const STEPS_PER_BATCH = 1000;
const MAX_TOTAL_STEPS = 2_000_000;

const BACKEND_HEALTH_URL = 'http://127.0.0.1:8000/health';
const BACKEND_NODE_URL = 'http://127.0.0.1:8000/node/local';
const BACKEND_LONGNAME_URL = 'http://127.0.0.1:8000/node/local/longname';
const BACKEND_SHORTNAME_URL = 'http://127.0.0.1:8000/node/local/shortname';
const BACKEND_ID_URL = 'http://127.0.0.1:8000/node/local/id';
const BACKEND_NODE_FIELD_URL = 'http://127.0.0.1:8000/node/local/field';
const BACKEND_SEND_MESSAGE_URL = 'http://127.0.0.1:8000/node/local/message';
const BACKEND_MESSAGES_URL = 'ws://127.0.0.1:8000/ws/messages';
const LOCAL_NODE_FIELDS = [
  'long_name',
  'short_name',
  'node_id',
  'hardware',
  'battery_level',
  'voltage',
  'uptime_seconds',
  'is_powered',
];

let interpreter: Interpreter | null = null;
let executionTimer: number | undefined;
let executionSteps = 0;
let waitingForAsyncCall = false;
let executionPaused = false;
let activeRequestController: AbortController | null = null;
let messageSocket: WebSocket | null = null;
type ReceivedPacket = Record<string, unknown> & {text: string};
let messageQueue: ReceivedPacket[] = [];
let messageWaiter: ((packet: ReceivedPacket) => void) | null = null;

const closeMessageConnection = () => {
  const socket = messageSocket;
  messageSocket = null;
  messageQueue = [];
  messageWaiter = null;
  if (socket) socket.close();
};

const updateCode = () => {
  codeElement.textContent = javascriptGenerator.workspaceToCode(ws);
};

const clearOutput = () => outputElement.replaceChildren();

const appendOutput = (message: string) => {
  const line = document.createElement('p');
  line.className = 'output-line';
  line.textContent = message;
  outputElement.appendChild(line);
};

const setExecutionButtons = (running: boolean) => {
  runButton.disabled = running;
  stopButton.disabled = !running;
  pauseButton.disabled = !running;
  pauseButton.textContent = 'Ⅱ Pause';
  executionPaused = false;
};

const finishExecution = (message: string) => {
  if (executionTimer !== undefined) {
    window.clearTimeout(executionTimer);
    executionTimer = undefined;
  }

  if (activeRequestController) {
    activeRequestController.abort();
    activeRequestController = null;
  }

  closeMessageConnection();
  waitingForAsyncCall = false;
  executionPaused = false;
  interpreter = null;
  setExecutionButtons(false);
  appendOutput(message);
};

const stopExecution = () => {
  if (!interpreter) return;

  if (executionTimer !== undefined) {
    window.clearTimeout(executionTimer);
    executionTimer = undefined;
  }

  if (activeRequestController) {
    activeRequestController.abort();
    activeRequestController = null;
  }

  closeMessageConnection();
  waitingForAsyncCall = false;
  executionPaused = false;
  interpreter = null;
  setExecutionButtons(false);
  appendOutput('Program stopped.');
};

const togglePause = () => {
  if (!interpreter) return;

  executionPaused = !executionPaused;

  if (executionPaused) {
    if (executionTimer !== undefined) {
      window.clearTimeout(executionTimer);
      executionTimer = undefined;
    }
    pauseButton.textContent = '▶ Resume';
    appendOutput('Program paused.');
    return;
  }

  pauseButton.textContent = 'Ⅱ Pause';
  appendOutput('Program resumed.');
  if (!waitingForAsyncCall) {
    executionTimer = window.setTimeout(runBatch, 0);
  }
};

// Register the approved application functions.
const initialiseInterpreter = (
  activeInterpreter: Interpreter,
  globalObject: unknown,
) => {
  const openMessageConnection = () => {
    if (messageSocket &&
        messageSocket.readyState !== WebSocket.CLOSED &&
        messageSocket.readyState !== WebSocket.CLOSING) {
      return;
    }

    const socket = new WebSocket(BACKEND_MESSAGES_URL);
    messageSocket = socket;

    socket.onmessage = (event: MessageEvent) => {
      if (interpreter !== activeInterpreter) return;

      try {
        const data: unknown = JSON.parse(String(event.data));
        if (!data || typeof data !== 'object') {
          throw new Error('Expected a message event object.');
        }

        const eventData = data as Record<string, unknown>;
        const message = eventData.message;
        const messageData = message && typeof message === 'object'
          ? message as Record<string, unknown>
          : null;
        if (eventData.type !== 'message.received' ||
            !messageData || typeof messageData.text !== 'string') {
          throw new Error('Unexpected message event shape.');
        }

        const packet = messageData as ReceivedPacket;
        if (messageWaiter) {
          const waiter = messageWaiter;
          messageWaiter = null;
          waiter(packet);
          return;
        }

        if (messageQueue.length >= 100) {
          messageQueue.shift();
          console.warn('Dropping the oldest queued incoming message.');
        }
        messageQueue.push(packet);
      } catch (error) {
        console.error('Could not process an incoming message event:', error);
        appendOutput('Ignored an invalid message event from the backend.');
      }
    };

    socket.onerror = () => {
      if (interpreter === activeInterpreter) {
        finishExecution('The backend message connection failed.');
      }
    };

    socket.onclose = () => {
      if (messageSocket === socket) {
        messageSocket = null;
      }
      if (interpreter === activeInterpreter && waitingForAsyncCall) {
        finishExecution('The backend message connection closed while waiting.');
      }
    };
  };

  const requestNextPacket = (
    onPacket: (packet: ReceivedPacket) => void,
  ) => {
    waitingForAsyncCall = true;

    const completeRequest = (packet: ReceivedPacket) => {
      if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
        return;
      }

      waitingForAsyncCall = false;
      messageWaiter = null;
      onPacket(packet);
      executionTimer = window.setTimeout(runBatch, 0);
    };

    const queuedPacket = messageQueue.shift();
    if (queuedPacket !== undefined) {
      window.setTimeout(() => completeRequest(queuedPacket), 0);
      return;
    }

    messageWaiter = completeRequest;
    openMessageConnection();
  };

  const waitForNextMessage = activeInterpreter.createAsyncFunction(
    (callback: (value: unknown) => void) => {
      requestNextPacket((packet) => callback(packet.text));
    },
  );
  activeInterpreter.setProperty(
    globalObject,
    'waitForNextMessage',
    waitForNextMessage,
  );

  const waitForNextPacket = activeInterpreter.createAsyncFunction(
    (callback: (value: unknown) => void) => {
      requestNextPacket((packet) => {
        const interpreterWithConversion = activeInterpreter as unknown as {
          nativeToPseudo: (value: unknown) => unknown;
        };
        callback(interpreterWithConversion.nativeToPseudo(packet));
      });
    },
  );
  activeInterpreter.setProperty(
    globalObject,
    'waitForNextPacket',
    waitForNextPacket,
  );

  // Display text and structured objects in the output panel.
  const addText = activeInterpreter.createNativeFunction((value: unknown) => {
    const interpreterWithConversion = activeInterpreter as unknown as {
      pseudoToNative: (value: unknown) => unknown;
    };

    const nativeValue = interpreterWithConversion.pseudoToNative(value);

    if (nativeValue !== null && typeof nativeValue === 'object') {
      appendOutput(JSON.stringify(nativeValue, null, 2));
    } else {
      appendOutput(String(nativeValue ?? ''));
    }
  });

  activeInterpreter.setProperty(globalObject, 'addText', addText);

  // Check whether the backend is running.
  const getBackendStatus = activeInterpreter.createAsyncFunction(
    (callback: (value: unknown) => void) => {
      waitingForAsyncCall = true;

      const controller = new AbortController();
      activeRequestController = controller;

      const completeRequest = (message: string) => {
        if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
          return;
        }

        waitingForAsyncCall = false;
        activeRequestController = null;

        callback(message);
        executionTimer = window.setTimeout(runBatch, 0);
      };

      fetch(BACKEND_HEALTH_URL, {
        method: 'GET',
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const data = await response.json() as {
            status?: string;
            service?: string;
          };

          if (data.status !== 'ok') {
            throw new Error('Unexpected health response');
          }

          completeRequest(
            `Backend status: ${data.status}\nService: ${data.service ?? 'Unknown'}`,
          );
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;

          const detail = error instanceof Error
            ? error.message
            : String(error);

          completeRequest(`Backend unavailable: ${detail}`);
        });
    },
  );

  activeInterpreter.setProperty(
    globalObject,
    'getBackendStatus',
    getBackendStatus,
  );

  const isBackendAvailable = activeInterpreter.createAsyncFunction(
    (callback: (value: unknown) => void) => {
      waitingForAsyncCall = true;

      const controller = new AbortController();
      activeRequestController = controller;

      const completeRequest = (available: boolean) => {
        if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
          return;
        }

        waitingForAsyncCall = false;
        activeRequestController = null;
        callback(available);
        executionTimer = window.setTimeout(runBatch, 0);
      };

      fetch(BACKEND_HEALTH_URL, {
        method: 'GET',
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            completeRequest(false);
            return;
          }

          const data = await response.json() as {status?: string};
          completeRequest(data.status === 'ok');
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          completeRequest(false);
        });
    },
  );
  activeInterpreter.setProperty(
    globalObject,
    'isBackendAvailable',
    isBackendAvailable,
  );

  // Retrieve the complete local node response.
  const getLocalNode = activeInterpreter.createAsyncFunction(
    (callback: (value: unknown) => void) => {
      waitingForAsyncCall = true;

      const controller = new AbortController();
      activeRequestController = controller;

      const completeRequest = (data: unknown) => {
        if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
          return;
        }

        waitingForAsyncCall = false;
        activeRequestController = null;

        const interpreterWithConversion = activeInterpreter as unknown as {
          nativeToPseudo: (value: unknown) => unknown;
        };
        callback(interpreterWithConversion.nativeToPseudo(data));
        executionTimer = window.setTimeout(runBatch, 0);
      };

      fetch(BACKEND_NODE_URL, {
        method: 'GET',
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const data: unknown = await response.json();
          completeRequest(data);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;

          const detail = error instanceof Error
            ? error.message
            : String(error);

          completeRequest({
            connected: false,
            node: null,
            metrics: null,
            error: {
              code: 'BACKEND_REQUEST_FAILED',
              message: detail,
            },
          });
        });
    },
  );

  activeInterpreter.setProperty(
    globalObject,
    'getLocalNode',
    getLocalNode,
  );

  // Register asynchronous functions that return simple values.
  const registerStringRequest = (
    functionName: string,
    url: string,
  ) => {
    const asyncFunction = activeInterpreter.createAsyncFunction(
      (callback: (value: unknown) => void) => {
        waitingForAsyncCall = true;

        const controller = new AbortController();
        activeRequestController = controller;

        const completeRequest = (value: unknown) => {
          if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
            return;
          }

          waitingForAsyncCall = false;
          activeRequestController = null;

          callback(value);
          executionTimer = window.setTimeout(runBatch, 0);
        };

        fetch(url, {
          method: 'GET',
          signal: controller.signal,
        })
          .then(async (response) => {
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }

            const data: unknown = await response.json();
            completeRequest(data);
          })
          .catch((error: unknown) => {
            if (controller.signal.aborted) return;

            const detail = error instanceof Error
              ? error.message
              : String(error);

            console.error(`Request failed (${functionName}):`, detail);
            completeRequest(null);
          });
      },
    );

    activeInterpreter.setProperty(
      globalObject,
      functionName,
      asyncFunction,
    );
  };

  registerStringRequest('getLocalLongname', BACKEND_LONGNAME_URL);
  registerStringRequest('getLocalShortname', BACKEND_SHORTNAME_URL);
  registerStringRequest('getLocalId', BACKEND_ID_URL);

  const getLocalNodeField = activeInterpreter.createAsyncFunction(
    (fieldName: unknown, callback: (value: unknown) => void) => {
      waitingForAsyncCall = true;

      const completeRequest = (value: unknown) => {
        if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
          return;
        }

        waitingForAsyncCall = false;
        activeRequestController = null;
        callback(value);
        executionTimer = window.setTimeout(runBatch, 0);
      };

      if (typeof fieldName !== 'string' ||
          LOCAL_NODE_FIELDS.indexOf(fieldName) === -1) {
        completeRequest(`Invalid local node field: ${String(fieldName)}`);
        return;
      }

      const controller = new AbortController();
      activeRequestController = controller;
      const url = `${BACKEND_NODE_FIELD_URL}?${new URLSearchParams({
        field_name: fieldName,
      })}`;

      fetch(url, {
        method: 'GET',
        signal: controller.signal,
      })
        .then(async (response) => {
          const data: unknown = await response.json().catch(() => null);
          if (!response.ok) {
            const detail = data && typeof data === 'object' &&
                'detail' in data && typeof data.detail === 'string'
              ? data.detail
              : `HTTP ${response.status}`;
            throw new Error(detail);
          }

          if (!data || typeof data !== 'object' ||
              !('connected' in data) || typeof data.connected !== 'boolean') {
            throw new Error('Unexpected response from the backend.');
          }

          const result = data as {
            connected: boolean;
            value?: unknown;
            value_text?: unknown;
            message?: unknown;
          };
          if (!result.connected) {
            completeRequest(
              typeof result.message === 'string'
                ? result.message
                : 'No device connected',
            );
            return;
          }

          if (typeof result.value_text === 'string') {
            completeRequest(result.value_text);
            return;
          }

          if (result.value === null || typeof result.value === 'string' ||
              typeof result.value === 'number' ||
              typeof result.value === 'boolean') {
            completeRequest(result.value);
            return;
          }

          throw new Error('Unexpected value from the backend.');
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;

          const detail = error instanceof Error ? error.message : String(error);
          console.error('Could not retrieve local node field:', detail);
          completeRequest(`Local node information unavailable: ${detail}`);
        });
    },
  );
  activeInterpreter.setProperty(
    globalObject,
    'getLocalNodeField',
    getLocalNodeField,
  );

  const sendMessage = activeInterpreter.createAsyncFunction(
    (message: unknown, callback: (value: unknown) => void) => {
      waitingForAsyncCall = true;

      const controller = new AbortController();
      activeRequestController = controller;

      const completeRequest = (result: string) => {
        if (interpreter !== activeInterpreter || !waitingForAsyncCall) {
          return;
        }

        waitingForAsyncCall = false;
        activeRequestController = null;
        callback(result);
        executionTimer = window.setTimeout(runBatch, 0);
      };

      fetch(BACKEND_SEND_MESSAGE_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: String(message ?? '')}),
        signal: controller.signal,
      })
        .then(async (response) => {
          const data: unknown = await response.json().catch(() => null);
          if (!response.ok) {
            const detail = data && typeof data === 'object' &&
                'detail' in data && typeof data.detail === 'string'
              ? data.detail
              : `HTTP ${response.status}`;
            throw new Error(detail);
          }

          if (!data || typeof data !== 'object' ||
              !('success' in data) || data.success !== true) {
            throw new Error('Unexpected response from the backend.');
          }

          completeRequest('Message sent.');
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;

          const detail = error instanceof Error ? error.message : String(error);
          console.error('Could not send Meshtastic message:', detail);
          completeRequest(`Message not sent: ${detail}`);
        });
    },
  );
  activeInterpreter.setProperty(globalObject, 'sendMessage', sendMessage);
};

const runBatch = () => {
  const activeInterpreter = interpreter;
  if (!activeInterpreter || waitingForAsyncCall || executionPaused) return;

  try {
    let stepsThisBatch = 0;

    while (stepsThisBatch < STEPS_PER_BATCH) {
      if (interpreter !== activeInterpreter) return;

      const hasMoreCode = activeInterpreter.step();

      executionSteps += 1;
      stepsThisBatch += 1;

      if (waitingForAsyncCall) return;

      if (!hasMoreCode) {
        finishExecution('Program completed.');
        return;
      }

      if (executionSteps >= MAX_TOTAL_STEPS) {
        finishExecution(
          'Execution stopped: the program exceeded the instruction limit.',
        );
        return;
      }
    }

    executionTimer = window.setTimeout(runBatch, 0);
  } catch (error) {
    console.error('Program execution failed:', error);
    const message = error instanceof Error ? error.message : String(error);
    finishExecution(`Program error: ${message}`);
  }
};

const runProgram = () => {
  if (interpreter) stopExecution();

  const code = javascriptGenerator.workspaceToCode(ws);

  if (!code.trim()) {
    clearOutput();
    appendOutput('There is nothing to run. Add some blocks first.');
    return;
  }

  clearOutput();
  executionSteps = 0;
  waitingForAsyncCall = false;

  try {
    interpreter = new Interpreter(code, initialiseInterpreter);
    setExecutionButtons(true);
    appendOutput('Program running…');
    runBatch();
  } catch (error) {
    console.error('Could not start program:', error);
    interpreter = null;
    setExecutionButtons(false);

    const message = error instanceof Error ? error.message : String(error);
    appendOutput(`Could not start program: ${message}`);
  }
};

// Restore the locally saved workspace.
try {
  load(ws);
} catch (error) {
  console.error('Could not restore the locally saved workspace:', error);
  appendOutput(
    'The locally saved workspace could not be loaded. You can load a project file instead.',
  );
}

updateCode();
setExecutionButtons(false);

// Save workspace changes and refresh generated code.
ws.addChangeListener((event: Blockly.Events.Abstract) => {
  if (event.isUiEvent) return;

  try {
    save(ws);
  } catch (error) {
    console.error('Could not save workspace locally:', error);
    appendOutput('Could not save the workspace in this browser.');
  }

  updateCode();
});

codeToggleButton.addEventListener('click', () => {
  const isNowVisible = codePane.hidden;
  codePane.hidden = !isNowVisible;
  codeToggleButton.textContent = isNowVisible ? 'Hide code' : 'Show code';
  codeToggleButton.setAttribute('aria-expanded', String(isNowVisible));
  window.requestAnimationFrame(() => Blockly.svgResize(ws));
});

saveButton.addEventListener('click', () => {
  try {
    exportWorkspace(ws);
    appendOutput('Project downloaded.');
  } catch (error) {
    console.error('Could not export project:', error);
    appendOutput('The project could not be saved to a file.');
  }
});

loadButton.addEventListener('click', () => loadInput.click());

loadInput.addEventListener('change', async () => {
  const file = loadInput.files?.[0];
  if (!file) return;

  if (interpreter) stopExecution();

  try {
    await importWorkspace(ws, file);
    save(ws);
    updateCode();
    appendOutput(`Loaded project: ${file.name}`);
  } catch (error) {
    console.error('Could not load project:', error);
    appendOutput(
      `Could not load "${file.name}". The current workspace has been preserved. Check that this is a valid Blockly project JSON file.`,
    );
  } finally {
    loadInput.value = '';
  }
});

runButton.addEventListener('click', runProgram);
stopButton.addEventListener('click', stopExecution);
pauseButton.addEventListener('click', togglePause);

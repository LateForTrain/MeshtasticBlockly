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
const outputElement = document.getElementById('output');

if (!blocklyDiv || !codeElement || !codePane || !codeToggleButton ||
    !saveButton || !loadButton || !loadInput || !runButton || !stopButton ||
    !outputElement) {
  throw new Error('One or more required UI elements are missing from index.html');
}

const ws = Blockly.inject(blocklyDiv, {toolbox});

// Keep execution bounded and yield to the browser between batches.
const STEPS_PER_BATCH = 1000;
const MAX_TOTAL_STEPS = 2_000_000;

let interpreter: Interpreter | null = null;
let executionTimer: number | undefined;
let executionSteps = 0;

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
};

const finishExecution = (message: string) => {
  if (executionTimer !== undefined) {
    window.clearTimeout(executionTimer);
    executionTimer = undefined;
  }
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
  interpreter = null;
  setExecutionButtons(false);
  appendOutput('Program stopped.');
};

// This is the only application function exposed to interpreted code for now.
const initialiseInterpreter = (
  activeInterpreter: Interpreter,
  globalObject: unknown,
) => {
  const addText = activeInterpreter.createNativeFunction((value: unknown) => {
    appendOutput(String(value ?? ''));
  });
  activeInterpreter.setProperty(globalObject, 'addText', addText);
};

const runBatch = () => {
  const activeInterpreter = interpreter;
  if (!activeInterpreter) return;

  try {
    let stepsThisBatch = 0;
    while (stepsThisBatch < STEPS_PER_BATCH) {
      if (interpreter !== activeInterpreter) return;

      const hasMoreCode = activeInterpreter.step();
      executionSteps += 1;
      stepsThisBatch += 1;

      if (!hasMoreCode) {
        finishExecution('Program completed.');
        return;
      }
      if (executionSteps >= MAX_TOTAL_STEPS) {
        finishExecution('Execution stopped: the program exceeded the instruction limit.');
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

try {
  load(ws);
} catch (error) {
  console.error('Could not restore the locally saved workspace:', error);
  appendOutput('The locally saved workspace could not be loaded. You can load a project file instead.');
}
updateCode();
setExecutionButtons(false);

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
    appendOutput(`Could not load "${file.name}". The current workspace has been preserved. Check that this is a valid Blockly project JSON file.`);
  } finally {
    loadInput.value = '';
  }
});

runButton.addEventListener('click', runProgram);
stopButton.addEventListener('click', stopExecution);

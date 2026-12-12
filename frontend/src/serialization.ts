/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from 'blockly/core';

const storageKey = 'mainWorkspace';

/**
 * Saves the state of the workspace to the browser's local storage.
 * @param workspace Blockly workspace to save.
 */
export const save = function (workspace: Blockly.Workspace) {
  const data = Blockly.serialization.workspaces.save(workspace);
  window.localStorage?.setItem(storageKey, JSON.stringify(data));
};

/**
 * Loads the saved state from local storage into the given workspace.
 * @param workspace Blockly workspace to load into.
 */
export const load = function (workspace: Blockly.Workspace) {
  const storedData = window.localStorage?.getItem(storageKey);
  if (!storedData) return;

  const data: unknown = JSON.parse(storedData);
  if (!isWorkspaceState(data)) {
    throw new Error('The locally saved workspace is not valid Blockly workspace data.');
  }

  Blockly.Events.disable();
  try {
    Blockly.serialization.workspaces.load(
      data as Parameters<typeof Blockly.serialization.workspaces.load>[0],
      workspace,
    );
  } finally {
    Blockly.Events.enable();
  }
};

/**
 * Downloads the current workspace as a JSON file.
 * @param workspace Blockly workspace to export.
 */
export const exportWorkspace = function (
  workspace: Blockly.Workspace,
  filename = 'meshtastic-project.json',
) {
  const data = Blockly.serialization.workspaces.save(workspace);
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

/**
 * Imports a Blockly JSON project. If loading fails, the previous workspace is restored.
 * @param workspace Target Blockly workspace.
 * @param file Selected JSON file.
 */
export const importWorkspace = async function (
  workspace: Blockly.Workspace,
  file: File,
) {
  const fileText = await file.text();
  const importedData: unknown = JSON.parse(fileText);

  if (!isWorkspaceState(importedData)) {
    throw new Error('The selected file is not valid Blockly workspace JSON.');
  }

  const previousData = Blockly.serialization.workspaces.save(workspace);

  Blockly.Events.disable();
  try {
    workspace.clear();
    Blockly.serialization.workspaces.load(
      importedData as Parameters<typeof Blockly.serialization.workspaces.load>[0],
      workspace,
    );
  } catch (error) {
    // Restore the previous workspace if the imported data is rejected.
    workspace.clear();
    Blockly.serialization.workspaces.load(previousData, workspace);
    throw error;
  } finally {
    Blockly.Events.enable();
  }
};

/**
 * Performs basic structural validation before passing data to Blockly.
 * Blockly performs the detailed validation when deserializing the workspace.
 */
function isWorkspaceState(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

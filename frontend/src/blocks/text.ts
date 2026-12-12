
/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from 'blockly/core';

const addText = {
  type: 'add_text',
  message0: 'Add text %1',
  args0: [
    {
      type: 'input_value',
      name: 'TEXT',
      check: 'String',
    },
  ],
  previousStatement: null,
  nextStatement: null,
  colour: 160,
  tooltip: 'Display text in the output panel.',
  helpUrl: '',
};

const getBackendStatus = {
  type: 'get_backend_status',
  message0: 'Get backend status',
  previousStatement: null,
  nextStatement: null,
  colour: 210,
  tooltip: 'Check whether the MeshtasticBlockly backend is running.',
  helpUrl: '',
};

const getLocalNode = {
  type: 'get_local_node',
  message0: 'Get local node information',
  output: null,
  colour: 210,
  tooltip: 'Retrieve information about the connected local Meshtastic node.',
  helpUrl: '',
};

export const blocks = Blockly.common.createBlockDefinitionsFromJsonArray([
  addText,
  getBackendStatus,
  getLocalNode,
]);


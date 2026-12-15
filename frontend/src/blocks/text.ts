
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

const getLocalLongname = {
  type: 'get_local_longname',
  message0: 'Get local node longname',
  output: null,
  colour: 210,
  tooltip: 'Retrieve longname for the connected local Meshtastic node.',
  helpUrl: '',
};

const getLocalShortname = {
  type: 'get_local_shortname',
  message0: 'Get local node shortname',
  output: null,
  colour: 210,
  tooltip: 'Retrieve shortname for the connected local Meshtastic node.',
  helpUrl: '',
};

const getLocalId = {
  type: 'get_local_id',
  message0: 'Get local node id',
  output: null,
  colour: 210,
  tooltip: 'Retrieve id for the connected local Meshtastic node.',
  helpUrl: '',
};

const localNodeInfo = {
  type: 'local_node_info',
  message0: 'local node %1',
  args0: [
    {
      type: 'field_dropdown',
      name: 'FIELD',
      options: [
        ['Name', 'long_name'],
        ['Short name', 'short_name'],
        ['ID', 'node_id'],
        ['Hardware', 'hardware'],
        ['Battery', 'battery_level'],
        ['Voltage', 'voltage'],
        ['Uptime (seconds)', 'uptime_seconds'],
        ['Powered', 'is_powered'],
      ],
    },
  ],
  output: null,
  colour: 210,
  tooltip: 'Get one value from the connected local Meshtastic node.',
  helpUrl: '',
};

const waitForNextMessage = {
  type: 'wait_for_next_message',
  message0: 'Wait for next text message',
  output: 'String',
  colour: 210,
  tooltip: 'Wait for and return the next text message received by the connected node.',
  helpUrl: '',
};

const sendMessage = {
  type: 'send_message',
  message0: 'Send text message %1',
  args0: [
    {
      type: 'input_value',
      name: 'TEXT',
      check: 'String',
    },
  ],
  previousStatement: null,
  nextStatement: null,
  colour: 210,
  tooltip: 'Transmit this text from the connected Meshtastic node when the program runs. Limited to 200 UTF-8 bytes and one message per second.',
  helpUrl: '',
};

export const blocks = Blockly.common.createBlockDefinitionsFromJsonArray([
  addText,
  getBackendStatus,
  getLocalNode,
  getLocalLongname,
  getLocalShortname,
  getLocalId,
  localNodeInfo,
  waitForNextMessage,
  sendMessage,
]);


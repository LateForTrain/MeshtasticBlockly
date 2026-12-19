
/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {Order} from 'blockly/javascript';
import * as Blockly from 'blockly/core';

export const forBlock = Object.create(null);

forBlock['add_text'] = function (
  block: Blockly.Block,
  generator: Blockly.CodeGenerator,
) {
  const text = generator.valueToCode(block, 'TEXT', Order.NONE) || "''";
  return `addText(${text});\n`;
};

forBlock['get_backend_status'] = function () {
  return 'addText(getBackendStatus());\n';
};

forBlock['is_backend_available'] = function () {
  return ['isBackendAvailable()', Order.FUNCTION_CALL];
};

forBlock['get_local_node'] = function () {
  return ['getLocalNode()', Order.FUNCTION_CALL];
};

forBlock['get_local_longname'] = function () {
  return ['getLocalLongname()', Order.FUNCTION_CALL];
};

forBlock['get_local_shortname'] = function () {
  return ['getLocalShortname()', Order.FUNCTION_CALL];
};

forBlock['get_local_id'] = function () {
  return ['getLocalId()', Order.FUNCTION_CALL];
};

forBlock['local_node_info'] = function (block: Blockly.Block) {
  const field = JSON.stringify(block.getFieldValue('FIELD'));
  return [`getLocalNodeField(${field})`, Order.FUNCTION_CALL];
};

forBlock['wait_for_next_message'] = function () {
  return ['waitForNextMessage()', Order.FUNCTION_CALL];
};

forBlock['wait_for_next_packet'] = function () {
  return ['waitForNextPacket()', Order.FUNCTION_CALL];
};

forBlock['received_message_field'] = function (
  block: Blockly.Block,
  generator: Blockly.CodeGenerator,
) {
  const packet = generator.valueToCode(block, 'PACKET', Order.NONE) || 'null';
  const field = JSON.stringify(block.getFieldValue('FIELD'));
  return [`${packet}[${field}]`, Order.MEMBER];
};

forBlock['send_message'] = function (
  block: Blockly.Block,
  generator: Blockly.CodeGenerator,
) {
  const text = generator.valueToCode(block, 'TEXT', Order.NONE) || "''";
  return `addText(sendMessage(${text}));\n`;
};
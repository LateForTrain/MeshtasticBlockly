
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

forBlock['get_local_node'] = function () {
  return ['JSON.parse(getLocalNode())', Order.FUNCTION_CALL];
};

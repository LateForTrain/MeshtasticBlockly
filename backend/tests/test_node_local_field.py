import unittest
from unittest.mock import AsyncMock

from fastapi import HTTPException

from app.api import node
from app.models.node import LocalNodeFieldResponse
from app.services.node_service import NodeService


class NodeLocalFieldTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.adapter = AsyncMock()
        self.service = NodeService(self.adapter)
        self.original_service = node.node_service
        node.node_service = self.service

    async def asyncTearDown(self):
        node.node_service = self.original_service

    async def test_valid_field_returns_typed_value(self):
        self.adapter.get_local_node_field.return_value = (True, 3.7)

        response = await node.get_local_node_field("voltage")

        self.assertEqual(
            response,
            LocalNodeFieldResponse(connected=True, value=3.7),
        )
        self.adapter.get_local_node_field.assert_awaited_once_with("voltage")

    async def test_invalid_field_lists_valid_names(self):
        with self.assertRaises(HTTPException) as raised:
            await node.get_local_node_field("arbitrary")

        self.assertEqual(raised.exception.status_code, 422)
        self.assertIn("long_name", raised.exception.detail)
        self.adapter.get_local_node_field.assert_not_awaited()

    async def test_disconnected_device_returns_readable_message(self):
        self.adapter.get_local_node_field.return_value = (False, None)

        response = await node.get_local_node_field("voltage")

        self.assertEqual(response.connected, False)
        self.assertIsNone(response.value)
        self.assertEqual(response.message, "No device connected")

    async def test_battery_level_101_reports_plugged_in(self):
        self.adapter.get_local_node_field.return_value = (True, 101)

        response = await node.get_local_node_field("battery_level")

        self.assertEqual(response.connected, True)
        self.assertIsNone(response.value)
        self.assertEqual(response.value_text, "Plugged in")

    async def test_unexpected_device_failure_returns_503(self):
        self.adapter.get_local_node_field.side_effect = RuntimeError("device error")

        with self.assertRaises(HTTPException) as raised:
            await node.get_local_node_field("voltage")

        self.assertEqual(raised.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()

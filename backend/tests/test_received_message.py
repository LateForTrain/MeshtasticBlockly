import asyncio
import unittest
from unittest.mock import Mock, patch

from app.adapters.meshtastic_adapter import MeshtasticAdapter


class ReceivedMessageTests(unittest.TestCase):
    def test_connection_uses_meshtastic_auto_detection_by_default(self):
        interface = Mock()
        interface.devPath = "detected-device"
        adapter = MeshtasticAdapter()

        with patch(
            "app.adapters.meshtastic_adapter.SerialInterface",
            return_value=interface,
        ) as serial_interface:
            asyncio.run(adapter._attempt_connection())

        serial_interface.assert_called_once_with(devPath=None)
        self.assertIs(adapter.interface, interface)

    def test_receive_callback_includes_packet_metadata(self):
        adapter = MeshtasticAdapter()
        received = []
        adapter.set_message_callback(received.append)

        adapter._on_receive(
            {
                "from": 1234,
                "fromId": "!abcd",
                "channel": 2,
                "rxSnr": 7.5,
                "rxRssi": -83,
                "hopLimit": 3,
                "id": 987654,
                "decoded": {
                    "portnum": "TEXT_MESSAGE_APP",
                    "text": "hello",
                },
            },
            None,
        )

        self.assertEqual(len(received), 1)
        self.assertEqual(received[0].text, "hello")
        self.assertEqual(received[0].sender_id, "!abcd")
        self.assertEqual(received[0].sender, "1234")
        self.assertEqual(received[0].channel, 2)
        self.assertEqual(received[0].snr, 7.5)
        self.assertEqual(received[0].rssi, -83)
        self.assertEqual(received[0].hop_limit, 3)
        self.assertEqual(received[0].packet_id, 987654)

    def test_missing_packet_metadata_is_none(self):
        adapter = MeshtasticAdapter()
        received = []
        adapter.set_message_callback(received.append)

        adapter._on_receive(
            {
                "decoded": {
                    "portnum": "TEXT_MESSAGE_APP",
                    "text": "hello",
                },
            },
            None,
        )

        self.assertEqual(len(received), 1)
        self.assertIsNone(received[0].snr)
        self.assertIsNone(received[0].rssi)
        self.assertIsNone(received[0].hop_limit)
        self.assertIsNone(received[0].packet_id)


if __name__ == "__main__":
    unittest.main()

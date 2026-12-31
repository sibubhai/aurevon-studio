import unittest
from unittest.mock import patch
from studio import plan, STORY_STYLES
import voicebox


class StudioTests(unittest.TestCase):
    def test_story(self):
        for style in STORY_STYLES:
            script = 'A coin fell into the bowl. पानी में सिक्का था।'
            rows = plan(script, style, 12)
            self.assertEqual(script, ' '.join(r['text'] for r in rows))
            self.assertAlmostEqual(sum(r['seconds'] for r in rows), 12)
            self.assertEqual(rows, plan(script, style, 12))

    def test_invalid_input(self):
        for args in [('',), ('X', 'invalid'), ('A. B.', 'Science', .5)]:
            with self.assertRaises(ValueError):
                plan(*args)

    @patch('voicebox.http.client.HTTPConnection')
    def test_closed(self, connection):
        connection.return_value.request.side_effect = ConnectionRefusedError()
        with self.assertRaisesRegex(voicebox.VoiceBoxClosed, 'VoiceBox kholo'):
            voicebox.check()
        connection.return_value.request.assert_called_once_with('GET', '/health')

    @patch('voicebox.http.client.HTTPConnection')
    def test_cloud(self, connection):
        response = connection.return_value.getresponse.return_value
        response.status = 200
        response.read.return_value = b'{"status":"healthy","cloud_enabled":true}'
        with self.assertRaises(ValueError):
            voicebox.check()


if __name__ == '__main__':
    unittest.main()

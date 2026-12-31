"""Use only the owner's already running desktop VoiceBox. No startup or fallback."""
import http.client
import json
import argparse
import re
import sqlite3
import wave
from contextlib import closing
from io import BytesIO
from pathlib import Path


class VoiceBoxClosed(InterruptedError):
    def __init__(self):
        super().__init__('VoiceBox kholo')


def check():
    # Direct loopback only. No proxy, redirects, launch, startup grace period or retries.
    conn = http.client.HTTPConnection('127.0.0.1', 17493, timeout=1)
    try:
        conn.request('GET', '/health')
        response = conn.getresponse()
        if response.status != 200:
            raise VoiceBoxClosed()
        data = json.loads(response.read(65537))
    except (OSError, http.client.HTTPException, ValueError) as exc:
        raise VoiceBoxClosed() from exc
    finally:
        conn.close()
    if not isinstance(data, dict) or data.get('status') != 'healthy':
        raise VoiceBoxClosed()
    if data.get('cloud_enabled') is not False:
        raise ValueError('VoiceBox cloud must be disabled for local narration.')


def request(path, data=None, binary=False):
    conn = http.client.HTTPConnection('127.0.0.1', 17493, timeout=15)
    try:
        body = json.dumps(data).encode() if data is not None else None
        conn.request('POST' if body else 'GET', path, body, {'Content-Type': 'application/json'})
        response = conn.getresponse()
        if response.status not in (200, 201, 202):
            raise ValueError(f"VoiceBox HTTP {response.status}. Check History before submitting again.")
        raw = response.read()
        return raw if binary else json.loads(raw)
    except (OSError, http.client.HTTPException) as exc:
        raise VoiceBoxClosed() from exc
    finally:
        conn.close()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def voice(args):
    check()
    for code in (args.profile, args.job):
        if code is not None:
            require(re.fullmatch(r'[a-zA-Z0-9-]{8,100}', code), 'Invalid ID')
    profile = request('/profiles/' + args.profile)
    require((profile.get('id'), profile.get('name'), profile.get('language'), profile.get('voice_type'))
            == (args.profile, args.name, args.language, 'cloned'), 'Profile mismatch')
    root = args.data.resolve(strict=True)
    uri = (root / 'voicebox.db').as_uri() + '?mode=ro'
    with closing(sqlite3.connect(uri, uri=True)) as db:
        samples = db.execute('select audio_path from profile_samples where profile_id=?',
                             (args.profile,)).fetchall()
    require(samples, 'Missing conditioning samples')
    for (relative,) in samples:
        sample = (root / relative).resolve(strict=True)
        require(root / 'profiles' in sample.parents and sample.is_file() and sample.stat().st_size,
                'Missing local sample')
    models = request('/models/status')['models']
    ready = [m for m in models if m.get('engine') == args.engine and m.get('model_name') == args.model
             and m.get('downloaded') is True and m.get('available') is True and not m.get('downloading')]
    require(len(ready) == 1, 'Exact local model unavailable')
    text = args.script.read_text(encoding='utf-8-sig').strip()
    require(text, 'Empty script')
    spec = dict(profile_id=args.profile, language=args.language, text=text,
                engine=args.engine, model_size=args.size)
    if not args.job:
        api = request('/openapi.json')
        schema = api['paths']['/generate']['post']['requestBody']['content']['application/json']['schema']
        fields = api['components']['schemas'][schema['$ref'].split('/')[-1]]['properties']
        payload = dict(spec, require_downloaded=True, personality=False, effects_chain=[])
        require(payload.keys() <= fields.keys(), 'Incompatible VoiceBox API')
        for key in ('language', 'engine'):
            variants = fields[key].get('anyOf', [fields[key]])
            require(any(spec[key] in v.get('enum', []) or
                        (v.get('pattern') and re.fullmatch(v['pattern'], spec[key])) for v in variants),
                    'Unsupported ' + key)
        job = request('/generate', payload)['id']
        print('Submitted once. When complete, repeat the command with --job', job)
        return
    result = request('/history/' + args.job)
    require(result.get('id') == args.job and result.get('status') == 'completed',
            'No completed job. Nothing submitted.')
    require(all(result.get(k) == v for k, v in spec.items()), 'Job does not match requested take')
    raw = request('/audio/' + args.job, binary=True)
    with wave.open(BytesIO(raw)) as audio:
        require(audio.getnframes() > 0, 'Empty WAV')
    with args.output.open('xb') as stream:
        stream.write(raw)
    print(args.output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('script', type=Path)
    parser.add_argument('--data', type=Path, required=True, help='Local VoiceBox data directory')
    for key in ('profile', 'name', 'model', 'engine'):
        parser.add_argument('--' + key, required=True)
    parser.add_argument('--language', choices=['hi', 'en'], required=True)
    parser.add_argument('--size')
    parser.add_argument('--job', help='Retrieve one completed job without submitting anything')
    parser.add_argument('--output', type=Path, default=Path('voice.wav'))
    try:
        voice(parser.parse_args())
    except (VoiceBoxClosed, OSError, ValueError, sqlite3.Error, KeyError, wave.Error) as error:
        raise SystemExit(str(error))

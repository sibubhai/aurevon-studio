# AUREVON Studio

## Windows production engine

[Download the production source ZIP](https://github.com/sibubhai/aurevon-studio/raw/main/aurevon-production-source.zip) · 1,028 production files · MIT

Extract the archive into a new folder. Read `production/README.md` for dependencies and local profile setup. Run `Launch_AUREVON_Studio.bat --check` from the production folder before opening Studio.

The Cinematic dashboard supports automatic startup of the verified Windows VoiceBox 0.7.2 build, explicit Hindi or English selection, and pasted stories targeting up to 60 seconds. Actual duration follows the narration. Models, voice samples, private projects and credentials are excluded. Live narration requires a working local installation.

SHA-256 of the ZIP is `aff4c8d5519f393bf466cdfba0786a5bc10ed78ed736c7c2e8104142c5640af9`.

## Community editor

A local animation editor for illustrated stories. Paste a script, preview a cast acting it out, then render an MP4 in portrait or landscape. Python plans the shots. Canvas draws the characters, sets, props and captions from the scene clock.

**Community edition · MIT · Python 3.11+**

## Try the editor

Clone this repo or download and extract the source ZIP. From the project directory, run

```sh
python studio.py
```

Open [127.0.0.1:18767](http://127.0.0.1:18767/) in a current browser. Press **Play** to watch the harbor story. Edit the text, choose a style and click **Build preview**. The timeline supports seeking and orientation changes. **Save script** downloads a UTF-8 text file. Stop the editor with Ctrl+C.

The preview uses the Python standard library and a local browser. It is silent. The editor binds to loopback, serves only its own UI assets and keeps the script in memory. It has no account or publishing integration.

## Render a video

Install Node.js 22 or later and FFmpeg with libx264 on PATH. Install the browser dependencies once.

```sh
npm install
npx playwright install chromium
python studio.py example.txt --style History --preview 5 --width 360 --output preview.mp4
python studio.py example.txt --style History --seconds 30 --width 1080 --fps 60 --output harbor.mp4
```

If Chrome is installed, you can set the environment variable `AUREVON_BROWSER` to `chrome` instead of downloading Chromium. On Windows PowerShell use `$env:AUREVON_BROWSER = "chrome"`.

- Default output is 540 × 960 at 30 fps. Use `--landscape` to swap the dimensions or `--encoder h264_nvenc` on a compatible NVIDIA system.
- Use `--audio narration.wav` for your own narration or stereo mix. Match `--seconds` to its duration. Longer tracks are trimmed and shorter tracks are padded. Existing outputs are protected.
- Rendering writes temporary JPEGs for the duration of the export. Allow several GB of free space for long videos.
- Use `python studio.py --help` for all options. Choose the same style and duration as the preview when rendering your saved script.

## How it works

| Module | Purpose |
| --- | --- |
| `core.py`, `ensemble_plan.py`, `topic_director.py` | Split narration into beats, select sets and assign recurring roles |
| `ensemble.mjs`, `ensemble_sets.mjs` | Draw actors, props, 15 illustrated sets and science diagrams |
| `world.js`, `editor.mjs` | Camera, parallax, scene timing, captions and timeline controls |
| `capture.mjs`, `studio.py` | Browser capture and FFmpeg export |
| `motion.py`, `qa_motion.py` | Optional frame-by-frame motion analysis |

The seven styles are Science, History, Stickman, Village, Mystery, Shorts and Cinema. Matching is rule-based. Use concrete nouns and short sentences. Unmatched lines can reuse a previous setting. Captions follow estimated reading time, so check synchronization against your audio. Use an installed Devanagari font for Hindi.

## Optional VoiceBox adapter

Use only profiles and recordings you have permission to use. Bring your own local VoiceBox installation, cloned profile and downloaded model. Start VoiceBox manually with cloud disabled. Check the flags with `python voicebox.py --help`.

```sh
python voicebox.py example.txt --data "DATA_DIRECTORY" --profile "PROFILE_ID" --name "PROFILE_NAME" --language hi --engine chatterbox --model chatterbox-tts
```

Replace the placeholders and select the language explicitly (`en` or `hi`) to match your own script and profile. Use a short test line first. The data directory must contain the local VoiceBox database and profiles directory. The adapter reads the sample paths in read-only mode and checks the model and API before submitting once. When the job is complete, repeat the command with `--job JOB_ID --output voice.wav`. It verifies the returned take before saving. The service must support these local endpoints and the corresponding database schema. If it is closed the adapter exits with “VoiceBox kholo”. It will never launch VoiceBox or silently select another voice.

The community edition excludes private production projects, voices, machine-specific launchers, models, music generation services and channel credentials. It does not include publishing automation. Third-party software and model licenses apply separately.

## Tests and contributions

```sh
python -m unittest -v
npm test
python -m pip install -r requirements.txt
python qa_motion.py preview.mp4
```

The last two commands are optional. Measure a 30 fps preview for the motion targets. These are editorial checks and a simple story can miss them. The VoiceBox tests use mocks. Check a real service with a permitted profile before production.

For a pull request, include a small original example and a test for changed behavior. Keep recordings, renders, secrets, downloaded models and personal paths out of commits.

## License

[MIT](LICENSE) for the code in this repository.

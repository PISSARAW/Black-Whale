"""Regenerate the original isolated-dry lip envelopes for picture-only retakes."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from formation_395_flashback_sound import guide_track, lips

OFFSETS = [0, *range(20, 421, 20), *range(470, 971, 50)]


def main():
    mode, source, output = sys.argv[1:]
    destination = Path(output)
    if mode == "opening":
        _, mouths, _ = guide_track(OFFSETS.index(int(source)))
        destination.write_text(json.dumps(lips(mouths)))
    elif mode == "feature":
        script = Path(__file__).resolve().parents[1] / "formation_395_feature_sound.py"
        with tempfile.TemporaryDirectory() as temp:
            subprocess.run([sys.executable, str(script), source, temp], check=True)
            destination.write_bytes(Path(temp, "mouth.json").read_bytes())
    else:
        raise ValueError(f"Unknown render source {mode}")


if __name__ == "__main__":
    main()

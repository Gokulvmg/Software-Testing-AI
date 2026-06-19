"""
Zip the STA project folder for backup or distribution.
Run: python zip_sta.py
"""
import zipfile
from pathlib import Path
from datetime import datetime

# STA folder = directory containing this script
STA_DIR = Path(__file__).parent
OUTPUT_DIR = STA_DIR.parent  # Save zip one level up (e.g. Desktop)

# Exclude these from the zip
EXCLUDE = {
    "node_modules",
    "__pycache__",
    ".git",
    "venv",
    "env1",
    ".env",
    "*.pyc",
    "sta_database.db",
    "dist",
    ".vite",
}


def should_exclude(path: Path) -> bool:
    """Check if path should be excluded from the zip."""
    parts = path.parts
    for exc in EXCLUDE:
        if exc in parts:
            return True
        if exc.startswith("*") and str(path).endswith(exc[1:]):
            return True
    return False


def zip_sta():
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    zip_name = OUTPUT_DIR / f"STA_{timestamp}.zip"

    count = 0
    with zipfile.ZipFile(zip_name, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in STA_DIR.rglob("*"):
            if file_path.is_file() and not should_exclude(file_path):
                arcname = file_path.relative_to(STA_DIR)
                zf.write(file_path, f"STA/{arcname}")
                count += 1
                print(f"  + {arcname}")

    print(f"\nCreated: {zip_name}")
    print(f"Total files: {count}")


if __name__ == "__main__":
    print("Zipping STA folder...\n")
    zip_sta()

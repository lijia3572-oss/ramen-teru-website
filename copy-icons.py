"""Copy generated food icons into ramen.jpg/icons for the site."""
from pathlib import Path
import shutil

SRC = Path(r"C:\Users\rikao\.cursor\projects\empty-window\assets")
DEST = Path(__file__).resolve().parent / "ramen.jpg" / "icons"

def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    copied = []
    for src in sorted(SRC.glob("icon-*.png")):
        dest = DEST / src.name
        shutil.copy2(src, dest)
        copied.append(src.name)
    print(f"Copied {len(copied)} icons to {DEST}")
    for name in copied:
        print(f"  - {name}")

if __name__ == "__main__":
    main()

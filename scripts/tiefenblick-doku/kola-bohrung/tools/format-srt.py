"""Export and format German .de.srt for Tiefenblick Doku EP01 (kola-bohrung) with Duden digits."""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
EP_REL = "scripts/tiefenblick-doku/kola-bohrung"
OUT_SRT = ROOT / "out/documentary/kola-bohrung/kola-bohrung.de.srt"

# Ordered longest-first replacements from TTS spelled-out words to Duden subtitle digits
REPLACEMENTS = [
    (r"\bzwölftausendzweihundertzweiundsechzig\b", "12.262"),
    (r"\bdreihundertvierundachtzigtausend\b", "384.000"),
    (r"\bsechstausenddreihunderteinundsiebzig\b", "6.371"),
    (r"\bfünfhundertachtundzwanzig Millionen D-Mark\b", "528 Millionen DM"),
    (r"\bzweihundertsiebzig Millionen Euro\b", "270 Millionen Euro"),
    (r"\bneuntausendeinhundertein\b", "9.101"),
    (r"\bzweihundertfünfundsechzig Grad Celsius\b", "265 °C"),
    (r"\bhundertachtzig Grad\b", "180 °C"),
    (r"\bhundert Grad Celsius\b", "100 °C"),
    (r"\bfünfundachtzig Grad\b", "85 °C"),
    (r"\bvierundzwanzigsten Mai neunzehnhundertsiebzig\b", "24. Mai 1970"),
    (r"\bneunzehnhundertneunundsechzig\b", "1969"),
    (r"\bneunzehnhundertsechsundsechzig\b", "1966"),
    (r"\bneunzehnhundertneunundachtzig\b", "1989"),
    (r"\bneunzehnhundertzweiundneunzig\b", "1992"),
    (r"\bneunzehnhundertsiebenundachtzig\b", "1987"),
    (r"\bneunzehnhundertvierundneunzig\b", "1994"),
    (r"\bneunzehnhundertneunzig\b", "1990"),
    (r"\bneunzehnhundertsechziger Jahren\b", "1960er-Jahren"),
    (r"\bneunzehnhundertneunziger Jahre\b", "1990er-Jahre"),
    (r"\bviertausend Meter\b", "4.000 Meter"),
    (r"\bdreiundachtzig Meter\b", "83 Meter"),
    (r"\bdreiundzwanzig Zentimeter\b", "23 Zentimeter"),
    (r"\bsechs Komma sieben Kilometern\b", "6,7 Kilometern"),
    (r"\bzwölf Komma drei Kilometer\b", "12,3 Kilometer"),
    (r"\bnull Komma zwei Prozent\b", "0,2 Prozent"),
    (r"\bfünfunddreißig bis vierzig Kilometer\b", "35 bis 40 Kilometer"),
    (r"\bsiebeneinhalb Kilometer\b", "7,5 Kilometer"),
    (r"\bdreihundert Millionen\b", "300 Millionen"),
    (r"\bzwei Milliarden\b", "2 Milliarden"),
    (r"\bzwanzig Jahre\b", "20 Jahre"),
    (r"\bzwölf dicken Bolzen\b", "12 dicken Bolzen"),
    (r"\bzwölf Kilometern\b", "12 Kilometern"),
    (r"\bzehn oder zwölf Kilometern\b", "10 oder 12 Kilometern"),
    (r"\bsieben Kilometern\b", "7 Kilometern"),
    (r"\bsieben Kilometer\b", "7 Kilometer"),
    (r"\bneun Kilometern\b", "9 Kilometern"),
    (r"\bdrei Kilometer\b", "3 Kilometer"),
    (r"\bS-G-drei\b", "SG-3"),
    (r"\bK-T-B\b", "KTB"),
]


def main():
    cmd = [sys.executable, str(ROOT / "documentary/tools/export-srt.py"), EP_REL, "--out", str(OUT_SRT)]
    subprocess.run(cmd, check=True)
    text = OUT_SRT.read_text(encoding="utf-8")
    for pattern, repl in REPLACEMENTS:
        text = re.sub(pattern, repl, text)
    OUT_SRT.write_text(text, encoding="utf-8")
    blocks = len([b for b in text.strip().split("\n\n") if b.strip()])
    print(f"✔ Formatted Duden SRT: {OUT_SRT.relative_to(ROOT).as_posix()} ({blocks} blocks)")


if __name__ == "__main__":
    main()

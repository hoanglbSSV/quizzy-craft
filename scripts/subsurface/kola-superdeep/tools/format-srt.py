"""Export and format US English .en.srt for Subsurface EP01 (kola-superdeep) with standard numerals & abbreviations."""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
EP_REL = "scripts/subsurface/kola-superdeep"
OUT_SRT = ROOT / "out/documentary/kola-superdeep/kola-superdeep.en.srt"

# Ordered longest-first replacements from TTS spelled-out words to standard US subtitle numerals
REPLACEMENTS = [
    (r"\bSixty-nine degrees north\b", "69°N"),
    (r"\bforty thousand two hundred thirty\b", "40,230"),
    (r"\btwenty-nine thousand eight hundred fifty-nine\b", "29,859"),
    (r"\btwo hundred thirty-eight thousand\b", "238,000"),
    (r"\beleven thousand seven hundred\b", "11,700"),
    (r"\bsix hundred one\b", "601"),
    (r"\bfive hundred nine degrees Fahrenheit\b", "509°F"),
    (r"\bfive hundred nine degrees\b", "509°F"),
    (r"\bthree hundred fifty-six degrees\b", "356°F"),
    (r"\btwo hundred twelve degrees Fahrenheit\b", "212°F"),
    (r"\btwo hundred twelve degrees\b", "212°F"),
    (r"\bone hundred fifty degrees\b", "150°F"),
    (r"\bthree-hundred-million-dollar\b", "$300 million"),
    (r"\btwo-hundred-seventy-two-foot\b", "272-foot"),
    (r"\bMay twenty-fourth, nineteen seventy\b", "May 24, 1970"),
    (r"\bmid-nineteen-nineties\b", "mid-1990s"),
    (r"\bmid-two-thousands\b", "mid-2000s"),
    (r"\bnineteen fifty-seven\b", "1957"),
    (r"\bnineteen sixty-one\b", "1961"),
    (r"\bnineteen sixty-six\b", "1966"),
    (r"\bnineteen sixty-nine\b", "1969"),
    (r"\bnineteen seventy-two\b", "1972"),
    (r"\bnineteen eighty-seven\b", "1987"),
    (r"\bnineteen eighty-nine\b", "1989"),
    (r"\bnineteen ninety-two\b", "1992"),
    (r"\bnineteen ninety-four\b", "1994"),
    (r"\bSeven point six miles\b", "7.6 miles"),
    (r"\bseven point six miles\b", "7.6 miles"),
    (r"\bfour point two miles\b", "4.2 miles"),
    (r"\bzero point two percent\b", "0.2%"),
    (r"\bfour thousand miles\b", "4,000 miles"),
    (r"\btwenty-five miles\b", "25 miles"),
    (r"\bthree to six miles\b", "3 to 6 miles"),
    (r"\bfour and a half miles\b", "4.5 miles"),
    (r"\bseven and a half miles\b", "7.5 miles"),
    (r"\bfive and a half miles\b", "5.5 miles"),
    (r"\beighteen-hour\b", "18-hour"),
    (r"\bnineteen years\b", "19 years"),
    (r"\btwenty years\b", "20 years"),
    (r"\btwo billion years\b", "2 billion years"),
    (r"\btwelve thick bolts\b", "12 thick bolts"),
    (r"\bnine inches\b", "9 inches"),
    (r"\bnine-inch\b", "9-inch"),
    (r"\bseven-mile\b", "7-mile"),
    (r"\bfour-mile\b", "4-mile"),
    (r"\beight miles\b", "8 miles"),
    (r"\bseven miles\b", "7 miles"),
    (r"\bfive miles\b", "5 miles"),
    (r"\bfour miles\b", "4 miles"),
    (r"\bS-G-three\b", "SG-3"),
    (r"\bK-T-B\b", "KTB"),
    (r"\bCUSS One\b", "CUSS I"),
    (r"\bMohorovicic\b", "Mohorovičić"),
]

# Handle rare phrases split across two consecutive SRT cue blocks
CROSS_BLOCK_FIXES = [
    (r"(floated over )eleven\s+thousand\s+seven(\r?\n\r?\n\d+\r?\n[^\r\n]+\r?\n)hundred\s+feet", r"\g<1>11,700\g<2>feet"),
    (r"(212°F)(\r?\n\r?\n\d+\r?\n[^\r\n]+\r?\n)Fahrenheit\s+", r"\g<1>\g<2>"),
    (r"(reached )twenty-nine\s+thousand(\r?\n\r?\n\d+\r?\n[^\r\n]+\r?\n)eight\s+hundred\s+fifty-nine\s+feet", r"\g<1>29,859\g<2>feet"),
    (r"twenty-nine\s+thousand\s+eight(\r?\n\r?\n\d+\r?\n[^\r\n]+\r?\n)hundred\s+fifty-nine\s+feet", r"29,859\g<1>feet"),
]


def main():
    cmd = [sys.executable, str(ROOT / "documentary/tools/export-srt.py"), EP_REL, "--out", str(OUT_SRT)]
    subprocess.run(cmd, check=True)
    text = OUT_SRT.read_text(encoding="utf-8")
    for pattern, repl in REPLACEMENTS:
        flex_pattern = pattern.replace(" ", r"\s+")
        text = re.sub(flex_pattern, repl, text)
    for pattern, repl in CROSS_BLOCK_FIXES:
        text = re.sub(pattern, repl, text)
    OUT_SRT.write_text(text, encoding="utf-8")
    blocks = len([b for b in text.strip().split("\n\n") if b.strip()])
    print(f"Formatted EN SRT: {OUT_SRT.relative_to(ROOT).as_posix()} ({blocks} blocks)")


if __name__ == "__main__":
    main()

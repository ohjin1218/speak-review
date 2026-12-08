# 새 문장 CSV 를 data/speak_sentences.csv 끝에 붙인다 (같은 영어 문장은 건너뜀)
# 사용: python -I -X utf8 tools/add_sentences.py 새파일.csv
# 새 파일은 deck,en,ko 또는 구분,영어,한국어[,추가일] 형식
import csv, re, sys
from pathlib import Path
DST = Path(__file__).resolve().parent.parent / "data" / "speak_sentences.csv"
norm = lambda s: " ".join(re.sub(r"[^a-z0-9 ]", "", s.lower().replace("’", "'")).split())
have = {norm(r[1]) for r in csv.reader(open(DST, encoding="utf-8-sig")) if len(r) > 1}
start = sum(1 for _ in csv.reader(open(DST, encoding="utf-8-sig"))) - 1
rows = [r for r in list(csv.reader(open(sys.argv[1], encoding="utf-8-sig")))[1:] if len(r) >= 3 and r[1].strip()]
out, skip = [], []
for r in rows:
    if norm(r[1]) in have: skip.append(r[1]); continue
    have.add(norm(r[1])); out.append([r[0], r[1].strip(), r[2].strip()])
with open(DST, "a", encoding="utf-8", newline="") as f:
    csv.writer(f, lineterminator="\n").writerows(out)
print(f"추가 {len(out)}개 (행 번호 {start}~{start + len(out) - 1}), 건너뜀 {len(skip)}개", skip)

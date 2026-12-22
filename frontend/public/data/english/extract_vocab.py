import json
from pathlib import Path

input_path = Path("vocab.json")
output_path = Path("vocab_synonyms.json")

with input_path.open("r", encoding="utf-8") as f:
    data = json.load(f)

# Support both a top-level list [...] and a wrapped object like {"words": [...]}
items = data if isinstance(data, list) else data.get("words", [])

extracted = [
    {
        "id": item.get("id"),"word": item.get("word"),"synonyms": item.get("synonyms", []),
    }
    for item in items
]

with output_path.open("w", encoding="utf-8") as f:
    json.dump(extracted, f, indent=2, ensure_ascii=False)

print(f"Wrote {len(extracted)} entries to {output_path}")

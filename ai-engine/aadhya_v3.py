"""Run beside aadhya_lab.py. Reuse its FAQ, original tests and answers."""
import re
from aadhya_lab import FAQ, TESTS, FALLBACK

# More ways to express each intent. The original seven questions stay unchanged.
EXAMPLES = {
    "parking": ["Can guests leave a vehicle on site?", "Where should I park my car?", "Is there a car park?"],
    "host": ["Who manages the property?", "Who operates the guest house?", "Who runs the homestay?"],
    "reviews": ["How did previous guests rate their stay?", "What do visitors think about this property?"],
    "arrival": ["How early can we enter our room?", "When does check-in start?"],
    "departure": ["By what time should guests leave their rooms?", "What is the deadline to vacate?", "When is checkout?"],
    "internet": ["Does the house have wireless internet?", "Can I connect to Wi-Fi?"],
}
# This lab has no verified answers about these specific features.
UNSUPPORTED = re.compile(
    r"\b(roof\w*|covered|uncovered|shade\w*|shelter\w*|garage|pool\w*|swimming|"
    r"ev|charging|cctv|guarded|security|speed|mbps|password|late checkout|early checkin)\b",
    re.I,
)

def decide(question, ranked):
    """A high similarity alone cannot establish an amenity."""
    q = re.sub(r"check[- ](in|out)", r"check\1", question.lower())
    if UNSUPPORTED.search(q):
        return None, "The requested detail is not in the FAQ."
    (topic, score), (_, runner_up) = ranked[:2]
    if score < 0.45:
        return None, "Low similarity"
    if score - runner_up < 0.06:
        return None, "Two topics are too close"
    return topic, "Matched"

def build_search():
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    examples, groups = [], {}
    for topic, (_, question, _) in FAQ.items():
        start = len(examples)
        examples.extend([question, *EXAMPLES[topic]])
        groups[topic] = slice(start, len(examples))
    vectors = model.encode(examples, normalize_embeddings=True, convert_to_tensor=True)

    def search(question):
        query = model.encode(question, normalize_embeddings=True, convert_to_tensor=True)
        scores = vectors @ query
        # Rank different topics, so two parking examples never compete for the margin.
        best = [(topic, scores[group].max().item()) for topic, group in groups.items()]
        return sorted(best, key=lambda pair: pair[1], reverse=True)
    return search

def main():
    search = build_search()
    def ask(question):
        ranked = search(question)
        topic, reason = decide(question, ranked)
        print("\n", question)
        print("Top topics:", [(t, round(s, 3)) for t, s in ranked[:2]])
        print("Decision:", reason)
        print("Answer:", FAQ[topic][2] if topic else FALLBACK)
        return topic

    correct = 0
    for question, expected in TESTS:
        result = ask(question)
        correct += result == expected
        print("PASS" if result == expected else "MISS", "| expected:", expected)
    print(f"Matched {correct}/{len(TESTS)} examples.")
    while True:
        try:
            question = input("Ask a question (Enter to quit): ").strip()
        except EOFError:
            return
        if not question:
            return
        ask(question)

if __name__ == "__main__":
    main()

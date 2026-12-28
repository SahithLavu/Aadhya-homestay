"""Lesson 1. Compare keyword matching and semantic retrieval on Aadhya FAQs."""
import re
import sys

# topic -> (keywords, example question, approved answer)
FAQ = {
    "parking": ("parking garage", "Is parking available at the homestay?",
                "Free parking is available on the premises."),
    "host": ("host owner harsha", "Who is the host of Aadhya Homestay?",
             "Sri Harsha is your host."),
    "arrival": ("arrival checkin", "When can I check in and arrive?",
                "Check-in starts at noon, Hampi local time."),
    "departure": ("departure checkout", "What time do I need to check out?",
                  "Checkout is by 10 am, Hampi local time."),
    "reviews": ("reviews feedback", "What do guests say in their reviews?",
                "Saini praised the scenery. Todkar found two bathrooms inconvenient for seven guests."),
    "internet": ("wifi internet", "Is Wi-Fi internet available?",
                 "Wi-Fi is listed among the facilities."),
}
TESTS = [
    ("Is parking available?", "parking"),
    ("Where can I leave my car?", "parking"),
    ("Who runs this place?", "host"),
    ("What did past visitors think?", "reviews"),
    ("When must we vacate the room?", "departure"),
    ("Is there a swimming pool?", None),
    ("Is parking covered by a roof?", None),
]
# None means our facts cannot answer the question.
FALLBACK = "I don't have that detail. Please check with Sri Harsha."


PHRASES = {
    "parking": r"\b(?:park|leave)\s+(?:(?:my|our|the|a)\s+)?(?:car|vehicle)\b",
    "host": r"\bwho\s+(?:runs|manages|operates)\b",
    "reviews": r"\b(?:visitors|guests|travelers)\b.*\b(?:think|say|feel|rate)\b",
    "arrival": r"\bcheck[ -]in\b",
    "departure": r"\b(?:check[ -]out|vacate)\b",
    "internet": r"\bwi-fi\b",
}


def supported(topic, question):
    # The listing confirms free parking but gives no details about facilities.
    if topic == "parking" and re.search(
        r"\b(?:covered|uncovered|roof\w*|shade\w*|garage|secure\w*|guarded|capacity|charging)\b",
        question, re.I
    ):
        return None
    return topic


def keyword(question):
    words = set(re.findall(r"[a-z]+", question.lower()))
    for topic, (keys, _, _) in FAQ.items():
        if words.intersection(keys.split()) or re.search(PHRASES[topic], question, re.I):
            return supported(topic, question)
    return None


def build_search():
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    topics = list(FAQ)
    paraphrases = {
        "parking": "Can guests leave their car on site?",
        "host": "Who runs the homestay?",
        "reviews": "What did previous visitors think of their stay?",
        "departure": "By what time must guests vacate their room?",
    }
    examples = [FAQ[t][1] for t in topics] + list(paraphrases.values())
    # Compute these once, then reuse them for every question.
    vectors = model.encode(examples, normalize_embeddings=True)

    def search(question):
        query = model.encode(question, normalize_embeddings=True)
        # For unit vectors the dot product equals cosine similarity.
        scores = vectors @ query
        # Compare distinct topics even when two examples match the same one.
        best = dict(zip(topics, scores))
        for topic, score in zip(paraphrases, scores[len(topics):]):
            best[topic] = max(best[topic], score)
        return sorted(best.items(), key=lambda pair: pair[1], reverse=True)
    return search


def main():
    search = None if "--keywords" in sys.argv else build_search()

    def compare(question):
        print("\n", question)
        topic = keyword(question)
        print("Keyword match:", topic)
        if search:
            first, second = search(question)[:2]
            print("Closest topics:", [(t, round(float(s), 3))
                  for t, s in (first, second)])
            # Experimental values. Measure false matches before using them.
            topic = supported(
                first[0], question) if first[1] >= 0.45 and first[1] - second[1] >= 0.06 else None
        print("Candidate:", FAQ[topic][2] if topic else FALLBACK)
        return topic

    correct = 0
    for question, expected in TESTS:
        result = compare(question)
        correct += result == expected
        print("PASS" if result == expected else "MISS", "| expected:", expected)
    print(f"\nMatched {correct}/{len(TESTS)} examples. Inspect the misses.")
    while True:
        try:
            question = input("\nAsk a question (Enter to quit): ").strip()
        except EOFError:
            break
        if not question:
            break
        compare(question)


if __name__ == "__main__":
    main()

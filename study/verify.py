"""Audit result files without fitting anything. Run from a checkout of this repo."""
import csv
import json
from pathlib import Path

import numpy as np
from sklearn.datasets import load_digits

from benchmark import HERE, SHIFTS, DIAGONALS, augment, measure, move


def read_js(name):
    src = (HERE.parent / "docs" / name).read_text()
    return json.loads(src.split("=", 1)[1].strip().rstrip(";"))


def main():
    sample = np.zeros((1, 64))
    sample[0, 17] = 1
    assert move(sample, 0, -1)[0, 16] == 1
    assert move(sample, 1, 1)[0, 26] == 1
    assert move(move(sample, 0, -1), 0, -1).sum() == 0  # no wrapping
    X, y = augment(sample, np.array([7]))
    assert X.shape == (5, 64) and y.tolist() == [7] * 5

    metrics = json.loads((HERE / "results" / "metrics.json").read_text())
    with (HERE / "results" / "predictions.csv").open() as f:
        rows = list(csv.DictReader(f))
    scores, points = read_js("scores.js"), read_js("data.js")
    original, labels = load_digits(return_X_y=True)
    assert len(rows) == 1797 * 9
    assert len(points) == 1797
    assert np.isfinite(np.array([p[:3] for p in points])).all()
    for i, p in enumerate(points):
        assert int(labels[i]) == p[3] and p[4] == int(scores["clean"][i][2])
        assert [int(c, 17) for c in p[5]] == original[i].tolist()
    order = ["majority", "logreg", "knn", "svm", "augmented"]
    for key in ["clean", *SHIFTS, *DIAGONALS]:
        subset = [r for r in rows if r["condition"] == key]
        assert [int(r["test_id"]) for r in subset] == list(range(len(labels)))
        assert [int(r["true"]) for r in subset] == labels.tolist()
        assert ["".join(r[m] for m in order) for r in subset] == scores[key]
    for key, group in {"clean":["clean"], "shifted": SHIFTS, "diagonal": DIAGONALS}.items():
        subset = [r for r in rows if r["condition"] in group]
        truth = np.array([int(r["true"]) for r in subset])
        for model in order:
            guess = np.array([int(r[model]) for r in subset])
            assert measure(truth, guess) == metrics["models"][model][key]
        pair = metrics["paired"][key]
        assert sum(pair[k] for k in ("fixed", "broken", "both_wrong", "both_right")) == len(subset)
        diff = metrics["models"]["augmented"][key]["correct"] - metrics["models"]["knn"][key]["correct"]
        assert diff == pair["fixed"] - pair["broken"]
    assert scores["clean"][18][2] == "8" and scores["left"][18][2:] == "558"
    print(f"Verified {len(rows):,} cases, {len(order)} classifiers and both browser data files.")


if __name__ == "__main__":
    main()

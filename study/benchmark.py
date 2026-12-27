"""Evaluate digit recognition on UCI's writer-disjoint split. See README.md."""
import argparse
import csv
import io
import json
import platform
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import scipy
import sklearn
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from threadpoolctl import threadpool_limits

URL = "https://archive.ics.uci.edu/static/public/80/optical+recognition+of+handwritten+digits.zip"
SHIFTS = {"left": (0, -1), "right": (0, 1), "up": (-1, 0), "down": (1, 0)}
DIAGONALS = {"up_left": (-1, -1), "up_right": (-1, 1),
             "down_left": (1, -1), "down_right": (1, 1)}
HERE = Path(__file__).resolve().parent


def load(archive):
    raw = archive.read_bytes() if archive else urllib.request.urlopen(URL, timeout=60).read()
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        train, test = (np.loadtxt(z.open(f"optdigits.{s}"), delimiter=",", dtype=np.int32)
                       for s in ("tra", "tes"))
    for data, n in [(train, 3823), (test, 1797)]:
        assert data.shape == (n, 65)
        assert np.all((data[:, :-1] >= 0) & (data[:, :-1] <= 16))
        assert set(data[:, -1]) == set(range(10))
    assert {tuple(r) for r in train[:, :-1]}.isdisjoint(map(tuple, test[:, :-1]))
    from sklearn.datasets import load_digits
    pixels, targets = load_digits(return_X_y=True)
    assert np.array_equal(test[:, :-1], pixels) and np.array_equal(test[:, -1], targets)
    return train[:, :-1] / 16, train[:, -1], test[:, :-1] / 16, test[:, -1]


def move(X, dy, dx):
    """Move the ink by at most one pixel along each axis. Crop the outgoing edge and fill the new edge with zero."""
    assert max(abs(dy), abs(dx)) == 1
    a = np.pad(X.reshape(-1, 8, 8), ((0, 0), (1, 1), (1, 1)))
    return a[:, 1-dy:9-dy, 1-dx:9-dx].reshape(-1, 64)


def augment(X, y):
    views = [X] + [move(X, *shift) for shift in SHIFTS.values()]
    return np.vstack(views), np.tile(y, len(views))


def measure(y, guesses):
    cm = confusion_matrix(y, guesses, labels=range(10))
    return dict(correct=int(cm.trace()), accuracy=round(accuracy_score(y, guesses), 8),
                macro_f1=round(f1_score(y, guesses, average="macro"), 8),
                confusion=cm.tolist())


def run(archive, out):
    X, y, T, labels = load(archive)
    out.mkdir(exist_ok=True, parents=True)
    # All models, transformations and parameters are fixed. No tuning on test scores.
    models = {
        "majority": DummyClassifier(strategy="most_frequent"),
        "logreg": LogisticRegression(alpha=1, solver="lbfgs", max_iter=2000, tol=1e-7),
        "knn": KNeighborsClassifier(n_neighbors=5, algorithm="brute"),
        "svm": SVC(kernel="rbf", C=1, gamma="scale"),
        "augmented": KNeighborsClassifier(n_neighbors=5, algorithm="brute"),
    }
    views = {"clean": T, **{name: move(T, *xy) for name, xy in (SHIFTS | DIAGONALS).items()}}
    summary = dict(train=len(X), test=len(T), python=platform.python_version(),
                   sklearn=sklearn.__version__, numpy=np.__version__, scipy=scipy.__version__,
                   models={})
    pred = {}
    for name, model in models.items():
        model.fit(*(augment(X, y) if name == "augmented" else (X, y)))
        results = {}
        for view, points in views.items():
            guesses = model.predict(points)
            pred[name, view] = guesses
            results[view] = measure(labels, guesses)
        shifted = np.concatenate([pred[name, v] for v in SHIFTS])
        results["shifted"] = measure(np.tile(labels, 4), shifted)
        diagonal = np.concatenate([pred[name, v] for v in DIAGONALS])
        results["diagonal"] = measure(np.tile(labels, 4), diagonal)
        summary["models"][name] = results
        print(name, *(f"{results[v]['accuracy']:.2%}" for v in [*views, "shifted"]),
              f"F1={results['clean']['macro_f1']:.4f}", flush=True)
    with (out / "predictions.csv").open("w", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["test_id", "condition", "true", *models])
        for v in views:
            for i, truth in enumerate(labels):
                writer.writerow([i, v, truth, *(pred[name, v][i] for name in models)])
    for group, keys in [("clean", ["clean"]), ("shifted", SHIFTS), ("diagonal", DIAGONALS)]:
        base = np.array([pred["knn", v] == labels for v in keys])
        aug = np.array([pred["augmented", v] == labels for v in keys])
        summary.setdefault("paired", {})[group] = {
            "fixed": int((~base & aug).sum()), "broken": int((base & ~aug).sum()),
            "both_wrong": int((~base & ~aug).sum()), "both_right": int((base & aug).sum()),
            "delta_pp": round(100 * (aug.mean() - base.mean()), 4)
        }
    (out / "metrics.json").write_text(json.dumps(summary, indent=2) + "\n")
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=Path, help="Local optdigits ZIP (default: download from UCI)")
    parser.add_argument("--out", type=Path, default=HERE / "results")
    args = parser.parse_args()
    with threadpool_limits(limits=1):
        run(args.archive, args.out)

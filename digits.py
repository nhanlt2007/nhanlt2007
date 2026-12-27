"""Reproduce the Digit Atlas projection and the held-out classification check.
Run with Python 3.12 + scikit-learn 1.10, NumPy 2.5, SciPy 1.18.
Data: E. Alpaydin & C. Kaynak, Optical Recognition of Handwritten Digits,
UCI Machine Learning Repository, https://doi.org/10.24432/C50P49 (CC BY 4.0).
The 1,797 examples are the subset packaged with scikit-learn.
"""
import csv
import json
from pathlib import Path

import numpy as np
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE
from threadpoolctl import threadpool_limits


def build():
    X, y = load_digits(return_X_y=True)
    # optdigits.tes is the same ordered set as load_digits. Verify labels and row IDs.
    with (Path(__file__).parent / "study/results/predictions.csv").open() as src:
        rows = list(csv.DictReader(src))
    clean = [r for r in rows if r["condition"] == "clean"]
    assert len(clean) == len(y)
    assert all((int(r["test_id"]), int(r["true"])) == (i, y[i]) for i,r in enumerate(clean))
    pred = np.array([int(r["knn"]) for r in clean])
    variants = {}
    for row in rows:
        values = variants.setdefault(row["condition"], [])
        assert int(row["test_id"]) == len(values)
        values.append("".join(row[m] for m in ["majority","logreg","knn","svm","augmented"]))
    # Unsupervised visualization of the full set. Nearby points tend to be similar;
    # the axes and distances between separated clusters have no physical meaning.
    xyz = TSNE(n_components=3, perplexity=35, init="pca", learning_rate="auto",
               max_iter=1000, random_state=42).fit_transform(X)
    xyz -= xyz.mean(axis=0)
    xyz /= np.linalg.norm(xyz, axis=1).max()
    points = []
    for point, label, guess, pixels in zip(xyz, y, pred, X):
        points.append([*[round(float(v), 5) for v in point], int(label), int(guess),
                       "".join("0123456789abcdefg"[int(p)] for p in pixels)])
    out = Path(__file__).with_name("docs")
    out.mkdir(exist_ok=True)
    (out / "data.js").write_text("const DATA=" + json.dumps(points, separators=(",", ":")) + ";\n")
    (out / "scores.js").write_text("const SCORES=" + json.dumps(variants, separators=(",", ":")) + ";\n")
    return points


if __name__ == "__main__":
    with threadpool_limits(limits=1):
        build()

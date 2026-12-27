"""Reproduce the Digit Atlas projection and the held-out classification check.
Run with Python 3.12 + scikit-learn 1.10, NumPy 2.5, SciPy 1.18.
Data: E. Alpaydin & C. Kaynak, Optical Recognition of Handwritten Digits,
UCI Machine Learning Repository, https://doi.org/10.24432/C50P49 (CC BY 4.0).
The 1,797 examples are the subset packaged with scikit-learn.
"""
import json
from pathlib import Path

import numpy as np
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from threadpoolctl import threadpool_limits


def build():
    X, y = load_digits(return_X_y=True)
    # Train on original 64-pixel features. The 3D coordinates never enter the classifier.
    train, test = train_test_split(np.arange(len(y)), test_size=0.2, stratify=y, random_state=42)
    model = KNeighborsClassifier(n_neighbors=5).fit(X[train], y[train])
    pred = np.full(len(y), -1)
    pred[test] = model.predict(X[test])
    matches = int((pred[test] == y[test]).sum())
    print(f"5-NN: {matches}/{len(test)} correct ({matches/len(test):.2%})")
    print("Mistakes (row, truth, prediction):",
          [(int(i), int(y[i]), int(pred[i])) for i in test if pred[i] != y[i]])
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
    return points


if __name__ == "__main__":
    with threadpool_limits(limits=1):
        build()

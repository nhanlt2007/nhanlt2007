# One pixel left

**A 5-nearest-neighbors model classified 97.89% of the original digits correctly. After a one-pixel horizontal or vertical shift it classified only 67.22% correctly.** Adding the four shifts to the training set raised accuracy on these shifted views to 97.73%. It also multiplied storage for the reference images by five.

[Try sample #0018](https://nhanlt2007.github.io/nhanlt2007/#shift) · [Inspect a regression](https://nhanlt2007.github.io/nhanlt2007/#regression) · [Row-level predictions](results/predictions.csv) · [Confusion matrices](results/metrics.json) · [Implementation](benchmark.py)

## What changed

The first version of Digit Atlas randomly split the 1,797 examples bundled with scikit-learn. Its 354/360 score described that split alone. Those 1,797 images are the official UCI test file. This study fits every model on the separate training file. The training and test writers are disjoint according to [UCI's documentation](https://archive.ics.uci.edu/ml/machine-learning-databases/optdigits/optdigits.names). The old and new scores cannot isolate a writer effect because the training sets and sizes changed too.

| Source | Writers | Images | Use |
|---|---:|---:|---|
| optdigits.tra | 30 | 3,823 | Fit models, including training augmentation |
| optdigits.tes | 13 others | 1,797 | Evaluate the original and eight derived views |

Each image contains 64 block counts in the range 0–16. Divide by 16 and keep all 64 features. The loader checks shape, class range, input range and cross-split duplicate pixels. None of the training vectors exactly matched a test vector. The interactive map projects the original test images using t-SNE, with fixed positions across all comparisons. Models never use the 3D positions.

## What the models got right

Each cell shows **accuracy / macro-F1**. Macro-F1 weights each of the ten digit classes equally. Values for shifted images are pooled across the four directions in each family.

| Classifier | Original | Horizontal or vertical | Diagonal |
|---|---:|---:|---:|
| Most frequent class | 10.13% / .0184 | 10.13% / .0184 | 10.13% / .0184 |
| Logistic regression | 94.82% / .9484 | 42.07% / .4100 | 15.53% / .1046 |
| RBF SVM | 97.61% / .9760 | 55.68% / .5490 | 25.17% / .2018 |
| 5-NN | 97.89% / .9788 | 67.22% / .6675 | 39.43% / .3711 |
| 5-NN with augmentation | **98.27% / .9828** | **97.73% / .9773** | **76.29% / .7563** |

Logistic regression uses L2 regularization with α = 1. The SVM uses C = 1 and gamma = scale. Both nearest-neighbor models use Euclidean distance, uniform voting and k = 5. Only the augmented version adds training examples. The other classifiers provide reference points. This comparison does not establish which model family would win with equal augmentation or hyperparameter tuning.

### A paired check on the same images

For each training image, the augmented model stores the original plus one shift in each cardinal direction. This raises its reference set from 3,823 to 19,115 vectors. No test image enters that set.

| Test views | Correct before → after | Fixed | Newly wrong | Change |
|---|---:|---:|---:|---:|
| Original | 1,759 → 1,766 of 1,797 | 10 | 3 | +0.39 pp |
| Horizontal or vertical | 4,832 → 7,025 of 7,188 | 2,234 | 41 | +30.51 pp |
| Diagonal | 2,834 → 5,484 of 7,188 | 2,843 | 193 | +36.87 pp |

A fixed case changes from wrong to correct. A regression changes from correct to wrong. The difference between these counts, divided by the number of views, gives the percentage-point change.

- **A correction.** In [row 18](https://nhanlt2007.github.io/nhanlt2007/#shift), the true digit is 8. A left shift makes the baseline predict 5. The augmented model restores 8. Shift that image up and left and both predict 5.
- **A regression.** In [row 134](https://nhanlt2007.github.io/nhanlt2007/#regression), baseline 5-NN reads the original 4 correctly. The augmented model predicts 1.
- **A weak class.** On diagonal shifts the augmented model recovered just 286 of 696 views of digit 8 (41.09% recall). The aggregate accuracy of 76.29% hides that gap.

## Limits and next decision

Each shift crops the outgoing edge and fills the new edge with zeros. At 8 × 8 resolution, a one-pixel move can remove ink. A diagonal move travels √2 pixels, so the diagonal result mixes direction, displacement and cropping. It is an exploratory follow-up after seeing the cardinal-shift results.

The four variants of a digit are correlated, and several images come from each writer. The 7,188 views are derived from the **same 1,797 originals**. These are descriptive results on a known benchmark. The test set was already visible during earlier exploration. No writer-level confidence interval or production reliability claim is implied.

If translated inputs are likely and storage is available, the augmented model is worth testing further. For centered inputs alone, seven additional correct answers may not justify five times as many stored vectors. A next study would separate clipping from translation using a padded canvas and reserve new writers for final validation.

## Reproduce the results

From the repository root, use Python 3.12 and the [pinned environment](requirements.txt). The first command after installation downloads the UCI archive. For offline use, pass a downloaded ZIP with `--archive /path/to/optical.zip`.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r study/requirements.txt
python study/benchmark.py
python digits.py
python study/verify.py
```

The [verification script](verify.py) checks zero padding, sample counts, class labels, the browser's pixel data and predictions, confusion matrices, paired differences and all aggregate scores. The CSV uses zero-based UCI test row IDs. Rows of a confusion matrix are true labels and columns are predicted labels, both ordered 0–9. Exact neighbor ties and t-SNE coordinates can vary between numerical environments.

## Attribution

E. Alpaydin and C. Kaynak (1998), [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This project scales the pixels, creates translations, projects samples into 3D and publishes predictions with the original labels.

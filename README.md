<img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/profile-sky/sky.gif" alt="Lâm Thành Nhân · AI Engineer · Saigon skyline in local time">

<p align="center">
  <a href="https://nhanlt2007.github.io/minh-chung-rag/"><b>Vietnamese RAG</b></a> &nbsp; · &nbsp; <a href="https://github.com/nhanlt2007?tab=repositories"><b>Projects</b></a> &nbsp; · &nbsp; <a href="https://nhanlt2007.github.io/nhanlt2007/"><b>3D Lab</b></a> &nbsp; · &nbsp; <a href="https://nhanlt2007.github.io/nhanlt2007/math.html"><b>Math Lab</b></a> &nbsp; · &nbsp; <a href="https://gist.github.com/nhanlt2007"><b>Gists</b></a>
</p>

**Xin chào, I’m Nhân.** I study **Data Science & AI**. I build Vietnamese search tools and test where models fail, from a misplaced citation to a one-pixel shift.

<picture><source media="(max-width: 600px)" srcset="./toolbox-small.png"><img width="100%" src="./toolbox.png" alt="Tools I use and study · Python, C++, NumPy, PyTorch, Hugging Face and Git"></picture>

## Data Science Lab

### 01　Minh Chứng · Vietnamese RAG

**Can a model cite a real number and still be wrong?** Qwen once gave a decision tree the Macro-F1 score of a logistic regression model. I built a Vietnamese Q&A demo where you can inspect the evidence behind each answer.

| Regression check · 24 known questions | Result |
|:---|---:|
| All required passages in the top five · BM25 + multilingual E5 | **16/16** |
| Answer matched the key facts and exact citation set | **16/16** |
| Unsupported answers shown to the user | **0/8** |

After the [first run](https://github.com/nhanlt2007/minh-chung-rag/blob/7d852021d2793b1695ef154b6b1870c556fa7db0/reports/challenge.json) scored 14/16, I added terminology hints and preserved source fractions. On the eight unsupported prompts, Qwen declined six and validation blocked two.

The public demo replays 64 development cases and searches the evidence in your browser. The [FastAPI service](https://github.com/nhanlt2007/minh-chung-rag/tree/main/app) runs Qwen3.5 9B locally.

**[Explore Minh Chứng ↗](https://nhanlt2007.github.io/minh-chung-rag/)** · [Source code](https://github.com/nhanlt2007/minh-chung-rag) · [Error analysis](https://github.com/nhanlt2007/minh-chung-rag/blob/main/reports/evaluation.md#challenge-errors) · [Challenge data](https://github.com/nhanlt2007/minh-chung-rag/blob/main/eval/challenge.tsv)

### 02　Verifiable RAG · Financial statements in Vietnamese

**What happens when the numbers in a statement disagree by one đồng?** The table checker preserves the difference and flags the affected rows. The SQLite answer path skips those rows.

Across eight reports, **130 of 133 accounting checks** matched. I traced the three exceptions back to the original tables and included a reproducible offline demo. Each supported answer links the figure to its report, page and line code.

**[Try the offline example ↗](https://github.com/nhanlt2007/verifiable-rag#thử-ngay-trên-máy)** · [Check the discrepancies](https://github.com/nhanlt2007/verifiable-rag/blob/main/docs/table-audit.md) · [Test results](https://github.com/nhanlt2007/verifiable-rag/actions/workflows/ci.yml)

### 03　Digit Atlas · One pixel left

**A one-pixel horizontal or vertical shift cut 5-NN accuracy from 97.89% to 67.22%.** I compared five classifier configurations on the [UCI writer split](https://archive.ics.uci.edu/ml/machine-learning-databases/optdigits/optdigits.names) using 30 writers for training and 13 different writers for testing.

<a href="https://nhanlt2007.github.io/nhanlt2007/#shift"><picture><source media="(max-width: 600px)" srcset="./atlas-small.gif"><img width="100%" src="./atlas.gif" alt="Digit Atlas · Animated 3D t-SNE map of 1,797 handwritten digits, colored by their true labels. After a left shift, 5-NN labels sample 18 as 5. The augmented version recovers the correct label 8."></picture></a>

| Accuracy | Original | Axial shift | Diagonal shift |
|:---|---:|---:|---:|
| 5-NN | 97.89% | 67.22% | 39.43% |
| 5-NN + augmentation | 98.27% | **97.73%** | 76.29% |

Adding four shifted copies of each training digit recovered **30.51 percentage points** on horizontal and vertical shifts. It took **5× the storage** for training images and still missed nearly one in four diagonal shifts.

**[Try the shift ↗](https://nhanlt2007.github.io/nhanlt2007/#shift)** · [See a regression](https://nhanlt2007.github.io/nhanlt2007/#regression) · [Methods & results](./study/) · [Predictions](./study/results/predictions.csv)

### 04　Gradient Lab

**Why does a learning rate of 0.25 fail here?** On this quadratic, gradient descent converges only for step sizes below 2/9 and above zero. Run 36 steps and see how momentum changes the outcome.

<a href="https://nhanlt2007.github.io/nhanlt2007/math.html"><picture><source media="(max-width: 600px)" srcset="./loss-small.gif"><img width="100%" src="./loss.gif" alt="Optimization on a quadratic loss surface. The dashed orange line shows gradient descent, the solid yellow line shows momentum. The chart compares loss on a logarithmic scale."></picture></a>

<p align="center">
  <a href="https://nhanlt2007.github.io/nhanlt2007/math.html"><strong>Try the optimizer ↗</strong></a> &nbsp; · &nbsp; <a href="./study/gradient.md">Derivation</a> &nbsp; · &nbsp; <a href="./study/check-loss.cjs">Tests</a>
</p>

## GitHub at a glance

<a href="https://github.com/nhanlt2007?tab=repositories"><img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/profile-sky/languages.svg" alt="Language share by code bytes across my public non-fork repositories, with repository and public Gist counts"></a>

<details>
<summary><b>Đọc bằng tiếng Việt</b></summary>

Mình là Nhân, sinh viên ngành Khoa học dữ liệu và Trí tuệ nhân tạo, định hướng AI Engineer. Mình thích trực quan hóa dữ liệu, xây dựng công cụ tìm kiếm tiếng Việt và kiểm tra câu trả lời của mô hình ngôn ngữ.

Trong [Minh Chứng](https://nhanlt2007.github.io/minh-chung-rag/), chọn **Dịch chéo** để xem Qwen so sánh hai mô hình. Ở phần đánh giá, lọc **Chưa đạt** để xem câu nào sai, thiếu nguồn hoặc bị bộ lọc chặn.

Với [Verifiable RAG](https://github.com/nhanlt2007/verifiable-rag), bạn có thể tra số liệu theo mã dòng, trang báo cáo và kỳ kế toán trên máy. [Ba phép đối chiếu chưa khớp](https://github.com/nhanlt2007/verifiable-rag/blob/main/docs/table-audit.md) cho thấy vì sao cần kiểm tra cả dữ liệu nguồn.

Trong [Digit Atlas](https://nhanlt2007.github.io/nhanlt2007/#shift), hãy thử dịch chữ số 8 sang trái một pixel. Mô hình 5-NN đọc nhầm thành 5. Chọn **Thử 5-NN tăng cường** để kiểm tra lại. Cách này vẫn có thể gây lỗi mới, như ở [mẫu 134](https://nhanlt2007.github.io/nhanlt2007/#regression).

Trong [Gradient Lab](https://nhanlt2007.github.io/nhanlt2007/math.html), hãy chọn **Thử η quá lớn** để xem sai số tăng như thế nào. Đặt hệ số động lượng β bằng 0 để kiểm tra hai thuật toán cho cùng kết quả.

</details>

<details>
<summary><b>Methods &amp; credits</b></summary>

The map uses t-SNE to project 64 pixel values into 3D. The models use the original 64 features, with 3,823 training images and 1,797 test images. Each family of shifts contains four derived views per test image. These views share the same original. The 3D coordinates are for display only.

Data adapted from E. Alpaydin & C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI, 1998 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), via scikit-learn. Tool logos from [Simple Icons](https://simpleicons.org/).

The skyline follows Vietnam time (UTC+7). The language chart uses GitHub Linguist byte counts for original public repositories. Gists are counted separately.

</details>

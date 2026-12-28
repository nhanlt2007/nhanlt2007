<a href="https://nhanlt2007.github.io/nhanlt2007/#saigon" title="Sài Gòn · Xem theo giờ Việt Nam và mùa lễ"><img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/profile-sky/sky.gif?v=2" alt="Lâm Thành Nhân · AI Engineer · Saigon skyline in local time"></a>

<p align="center">
  <a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#noi-bat"><b>✦ Dự án nổi bật</b></a>　 · 　<a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#tat-ca"><b>Tất cả dự án ↗</b></a>　 · 　<a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#ky-nang">Kỹ năng</a>　 · 　<a href="https://gist.github.com/nhanlt2007">Gists</a>
</p>

**Xin chào, I’m Nhân.** I study Data Science & AI in Vietnam. I build tools for Vietnamese search, visual tracking and financial analysis. I test what happens when a source is missing, a vehicle disappears from view or an input shifts by one pixel.

## Skills & tools

<a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#ky-nang"><picture><source media="(max-width: 600px)" srcset="./skills-mobile.svg"><img width="100%" src="./skills.svg" alt="Tools I use and study · Python, Rust, C++, JavaScript, SQLite, FastAPI, NumPy, SciPy, scikit-learn, PyTorch, OpenCV, Hugging Face, Git, GitHub Actions, pytest, HTML, CSS and PyPI"></picture></a>

**Retrieval** · BM25, E5, RRF, BGE reranking, local LLM evaluation<br>
**Vision** · Optical flow, object tracking, trajectory prediction<br>
**Data** · SQL, reconciliation, time series, walk-forward testing

## Dự án nổi bật

| Project | What to explore |
|:--|:--|
| [**OpenSight**](https://github.com/nhanlt2007/opensight) | Track highway traffic and inspect two-second trajectory forecasts. |
| [**EvidRoute**](https://github.com/nhanlt2007/evidroute) | Check quoted evidence and route AI requests within a budget. |
| [**Minh Chứng**](https://nhanlt2007.github.io/minh-chung-rag/) | Compare Vietnamese retrieval methods on a 3D evidence map. |
| [**Đối Chiếu**](https://nhanlt2007.github.io/verifiable-rag/) | Trace a change in profit to its original financial statement. |

<details>
<summary><b>Tất cả dự án trên GitHub</b> · Bấm để mở danh sách</summary>

<!-- repos:start -->

- [`evidroute`](https://github.com/nhanlt2007/evidroute)
- [`minh-chung-rag`](https://github.com/nhanlt2007/minh-chung-rag)
- [`opensight`](https://github.com/nhanlt2007/opensight)
- [`quant-guard`](https://github.com/nhanlt2007/quant-guard)
- [`settlement-liquidity`](https://github.com/nhanlt2007/settlement-liquidity)
- [`verifiable-rag`](https://github.com/nhanlt2007/verifiable-rag)

<!-- repos:end -->

**Interactive labs**　[Digit Atlas](https://nhanlt2007.github.io/nhanlt2007/#shift) · [Gradient Lab](https://nhanlt2007.github.io/nhanlt2007/math.html)

</details>

<p align="center"><a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#tat-ca"><b>Xem tất cả dự án và tìm theo kỹ năng →</b></a></p>

<details>
<summary><b>Data Science Lab</b> · Open experiments, benchmarks and demos</summary>

### 01　Minh Chứng · Vietnamese retrieval & local LLMs

**Can a model find the right passage and still give a poor answer?** Try question 47. BM25 puts one of the two required sources at rank 7. Switch to RRF and both move into the top three.

<a href="https://nhanlt2007.github.io/minh-chung-rag/"><img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/minh-chung-rag/38fd20defa379b6780cb654dd153ccce5a78aacc/reports/preview.jpg" alt="Minh Chứng · Rotate the 3D evidence map and compare the rankings of four retrieval methods"></a>

| Experiment | Result |
|:---|:---|
| Find the labeled passage in 240 Vietnamese XQuAD examples | **239/240** in the first five after BGE reranking |
| Insert the source and ask Qwen3.5 9B for an exact quote | **21/48** exact spans before verification, **18/48** after |
| Remove the source and check whether Qwen declines¹ | **34/40** model refusals, **39/40** system refusals after verification |

¹ I excluded eight pairs where a reference string remained in another passage. The second pass also withheld 10 of 48 answers when a labeled source was present. The [paired experiment](https://nhanlt2007.github.io/minh-chung-rag/#probe) shows this trade-off.

In a separate [local QA app](https://nhanlt2007.github.io/minh-chung-rag/qa.html), Qwen selects evidence cards for verbatim quotation. The system passed 88/88 known regression cases, including 22 unsupported questions.

**[Open the 3D lab ↗](https://nhanlt2007.github.io/minh-chung-rag/)** · [Inspect Qwen](https://nhanlt2007.github.io/minh-chung-rag/#probe) · [Ask about my ML experiments](https://nhanlt2007.github.io/minh-chung-rag/qa.html) · [Methods & code](https://github.com/nhanlt2007/minh-chung-rag/blob/main/reports/lab.md)

### 02　Đối Chiếu · Verifiable financial data

**DMN’s revenue rose 11.9% while operating profit fell 66.3%. Where did the difference come from?** Follow the waterfall from 2023 to 2024. Select an expense to inspect its exact amount, page and original row.

<a href="https://nhanlt2007.github.io/verifiable-rag/"><img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/verifiable-rag/042513eb630d70b4650aa35676cbce7afbe8cc19/docs/preview.jpg" alt="Đối Chiếu · Interactive operating profit flows and evidence from Vietnamese financial statements"></a>

Across eight reports, SQLite checks reconcile **130 of 133** accounting identities. The other three remain visible for review. The offline answer service skips flagged rows.

**[Explore the statements ↗](https://nhanlt2007.github.io/verifiable-rag/)** · [Trace the change](https://nhanlt2007.github.io/verifiable-rag/#bridge) · [Inspect discrepancies](https://nhanlt2007.github.io/verifiable-rag/#audit) · [Code & offline API](https://github.com/nhanlt2007/verifiable-rag)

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

</details>

## GitHub at a glance

<a href="https://github.com/nhanlt2007?tab=repositories"><img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/profile-sky/languages.svg" alt="Language share by code bytes across my public non-fork repositories, with repository and public Gist counts"></a>

<details>
<summary><b>Đọc bằng tiếng Việt</b></summary>

Mình là Nhân, sinh viên ngành Khoa học dữ liệu và Trí tuệ nhân tạo, định hướng AI Engineer. Mình thích trực quan hóa dữ liệu, xây dựng công cụ tìm kiếm tiếng Việt và kiểm tra câu trả lời của mô hình ngôn ngữ.

Trong [Minh Chứng](https://nhanlt2007.github.io/minh-chung-rag/), chuyển từ BM25 sang RRF ở câu 47 rồi mở [bản hỏi đáp](https://nhanlt2007.github.io/minh-chung-rag/qa.html), chọn **Dịch chéo** để xem Qwen so sánh hai mô hình. Ở phần [kiểm tra Qwen](https://nhanlt2007.github.io/minh-chung-rag/#probe), thử chuyển giữa các cách đọc để xem khi nào hệ thống bỏ sót câu có thể trả lời.

Mở [Đối Chiếu](https://nhanlt2007.github.io/verifiable-rag/) và chọn một dải màu để xem số gốc theo kỳ báo cáo. Chọn SVC năm 2023 để kiểm tra phần lệch một đồng ở mã 30. [Ba phép đối chiếu chưa khớp](https://github.com/nhanlt2007/verifiable-rag/blob/main/docs/table-audit.md) cho thấy vì sao cần kiểm tra cả dữ liệu nguồn.

Trong [Digit Atlas](https://nhanlt2007.github.io/nhanlt2007/#shift), hãy thử dịch chữ số 8 sang trái một pixel. Mô hình 5-NN đọc nhầm thành 5. Chọn **Thử 5-NN tăng cường** để kiểm tra lại. Cách này vẫn có thể gây lỗi mới, như ở [mẫu 134](https://nhanlt2007.github.io/nhanlt2007/#regression).

Trong [Gradient Lab](https://nhanlt2007.github.io/nhanlt2007/math.html), hãy chọn **Thử η quá lớn** để xem sai số tăng như thế nào. Đặt hệ số động lượng β bằng 0 để kiểm tra hai thuật toán cho cùng kết quả.

</details>

<details>
<summary><b>Methods &amp; credits</b></summary>

The Digit Atlas map uses t-SNE to project 64 pixel values into 3D. The models use the original 64 features, with 3,823 training images and 1,797 test images. Each family of shifts contains four derived views per test image. These views share the same original. The 3D coordinates are for display only.

Data adapted from E. Alpaydin & C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI, 1998 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), via scikit-learn. Tool logos from [Simple Icons](https://simpleicons.org/).

The skyline follows Vietnam time (UTC+7). The language chart uses GitHub Linguist byte counts for original public repositories. Gists are counted separately.

</details>

<p align="center"><a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#noi-bat"><b>✦ Xem dự án nổi bật</b></a>　 · 　<a href="https://nhanlt2007.github.io/nhanlt2007/projects.html#tat-ca"><b>Khám phá tất cả dự án ↗</b></a></p>

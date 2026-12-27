<img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/profile-sky/sky.gif" alt="Lâm Thành Nhân · AI Engineer · Saigon skyline in local time">

<p align="center">
  <a href="https://github.com/nhanlt2007?tab=repositories"><b>Projects</b></a> &nbsp; · &nbsp; <a href="https://nhanlt2007.github.io/nhanlt2007/"><b>3D Lab</b></a> &nbsp; · &nbsp; <a href="https://nhanlt2007.github.io/nhanlt2007/math.html"><b>Math Lab</b></a> &nbsp; · &nbsp; <a href="https://gist.github.com/nhanlt2007"><b>Gists</b></a>
</p>

**Xin chào, I’m Nhân.** I study **Data Science & AI**. I build Vietnamese search tools, explore LLMs and RAG, and visualize where models go wrong.

<picture><source media="(max-width: 600px)" srcset="./toolbox-small.png"><img width="100%" src="./toolbox.png" alt="Tools I use and study · Python, C++, NumPy, PyTorch, Hugging Face and Git"></picture>

## Data Science Lab

### 01　Digit Atlas

**Why did the model read an 8 as a 7?** Explore 1,797 handwritten digits in 3D and inspect the six errors made by a 5-NN classifier.

<a href="https://nhanlt2007.github.io/nhanlt2007/"><picture><source media="(max-width: 600px)" srcset="./atlas-small.gif"><img width="100%" src="./atlas.gif" alt="Digit Atlas · Animated 3D t-SNE map of 1,797 handwritten digits, colored by their true labels. The 5-NN classifier got 354 of 360 test samples right."></picture></a>

<p align="center">
  <a href="https://nhanlt2007.github.io/nhanlt2007/"><strong>Explore in 3D ↗</strong></a> &nbsp; · &nbsp; <a href="./digits.py">Python source</a> &nbsp; · &nbsp; <a href="https://doi.org/10.24432/C50P49">UCI dataset</a>
</p>

### 02　Gradient Lab

**What happens when the learning rate is too high?** Compare gradient descent with momentum over 36 steps on the same loss surface.

<a href="https://nhanlt2007.github.io/nhanlt2007/math.html"><picture><source media="(max-width: 600px)" srcset="./loss-small.gif"><img width="100%" src="./loss.gif" alt="Optimization on a quadratic loss surface. The dashed orange line shows gradient descent, the solid yellow line shows momentum. The chart compares loss on a logarithmic scale."></picture></a>

<p align="center">
  <a href="https://nhanlt2007.github.io/nhanlt2007/math.html"><strong>Try the optimizer ↗</strong></a> &nbsp; · &nbsp; <a href="./docs/loss.js">Equations &amp; code</a>
</p>

## GitHub at a glance

<a href="https://github.com/nhanlt2007?tab=repositories"><img width="100%" src="https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/profile-sky/languages.svg" alt="Language share by code bytes across my public non-fork repositories, with repository and public Gist counts"></a>

<details>
<summary><b>Đọc bằng tiếng Việt</b></summary>

Mình là Nhân, sinh viên ngành Khoa học dữ liệu và Trí tuệ nhân tạo, định hướng AI Engineer. Mình thích trực quan hóa dữ liệu, xây dựng công cụ tìm kiếm tiếng Việt và kiểm tra câu trả lời của mô hình ngôn ngữ.

Trong [Digit Atlas](https://nhanlt2007.github.io/nhanlt2007/), mỗi điểm đại diện cho một chữ số viết tay. Màu cho biết nhãn thật. Thử chọn **Xem 6 lỗi** để khám phá những nét chữ khiến mô hình nhầm lẫn.

Trong [Gradient Lab](https://nhanlt2007.github.io/nhanlt2007/math.html), hãy chọn **Thử η quá lớn** để xem sai số tăng như thế nào. Đặt hệ số động lượng β bằng 0 để kiểm tra hai thuật toán cho cùng kết quả.

</details>

<details>
<summary><b>Methods &amp; credits</b></summary>

The map uses t-SNE to project 64 pixel values into 3D. The 5-nearest-neighbors classifier uses the original 64 features, with 1,437 training images and 360 held-out examples. The projection is for visualization only.

Data adapted from E. Alpaydin & C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI, 1998 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), via scikit-learn. Tool logos from [Simple Icons](https://simpleicons.org/).

The skyline follows Vietnam time (UTC+7). The language chart uses GitHub Linguist byte counts for original public repositories. Gists are counted separately.

</details>

# Why a step of 0.25 can make the loss explode

[Run Gradient Lab](https://nhanlt2007.github.io/nhanlt2007/math.html) · [Browser implementation](../docs/loss.js) · [Numerical checks](check-loss.cjs)

Consider the quadratic loss $L(x,y)=(x^2+9y^2)/2$ with initial point $(-3.7,1.25)$ and zero initial velocity. Its gradient is $(x,9y)$. Because the second direction is nine times as steep at equal coordinate magnitudes, the same step size can shrink one coordinate and amplify the other.

## A prediction before running the animation

For gradient descent with a constant learning rate $\eta$, the exact iterates are

$$x_k=-3.7(1-\eta)^k, \qquad y_k=1.25(1-9\eta)^k.$$

Both coordinates converge to zero if both multipliers have magnitude less than one. This gives **$0<\eta<2/9$**. At the boundary, the second coordinate flips sign without shrinking. At $\eta=0.25$ its magnitude grows by a factor of 1.25 every step.

The initial loss is 13.87625. The [same function used in the browser](../docs/loss.js) produces these values after 36 updates.

| Step size | Gradient descent | Momentum with β = 0.63 |
|---:|---:|---:|
| 0.12 | 6.889 × 10⁻⁴ | 4.934 × 10⁻⁷ |
| 0.21 | 1.597 × 10⁻³ | 9.141 × 10⁻⁷ |
| 0.25 | 6.677 × 10⁷ | 1.340 × 10⁻⁶ |

## Why momentum behaves differently

Gradient Lab uses the heavy-ball update $v_{k+1}=\beta v_k+\nabla L(w_k)$ followed by $w_{k+1}=w_k-\eta v_{k+1}$. Eliminating velocity yields a scalar recurrence for a coordinate $z$ with curvature $\lambda$ equal to 1 or 9.

$$z_{k+1}=(1+\beta-\eta\lambda)z_k-\beta z_{k-1}.$$

At $\eta=0.25$ and $\beta=0.63$, the coefficients of $z_k$ are 1.38 and −0.62. In both directions their squares are less than $4\beta=2.52$, so each characteristic polynomial has a complex conjugate pair of roots. The product of the roots is $\beta$, hence their magnitude is $\sqrt{0.63}\approx0.794$. The oscillations decay.

These results apply to this quadratic and update rule. They do not give a universal learning rate for neural networks. The graph clips loss below 10⁻⁶ for display and rescales the surface when a trajectory grows. Read the numeric loss for comparisons.

From the repository root, run `node study/check-loss.cjs` to check every displayed step against the closed form or the recurrence, including the boundary case.

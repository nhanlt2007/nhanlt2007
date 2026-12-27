/* Run with node study/check-loss.cjs. Requires only Node's standard library. */
const assert = require("node:assert/strict");
const {trace, loss} = require("../docs/loss.js");
function close(a, b) {
  assert.ok(Math.abs(a-b) <= 1e-10 * Math.max(1,Math.abs(b)), a+" differs from "+b);
}
for (const eta of [0.12,0.21,2/9,0.25]) {
  for (const beta of [0,0.63]) {
    const path = trace(eta, beta);
    assert.equal(path.length,37);
    for (const [k,p] of path.entries()) {
      close(p.L, loss(p.x,p.y));
      for (const [axis,lambda] of [["x",1],["y",9]]) {
        if (!beta) close(p[axis],path[0][axis]*(1-eta*lambda)**k);
        if(k>0) {
          const prev=path[k-1][axis], prev2=path[Math.max(0,k-2)][axis];
          close(p[axis],(1+beta-eta*lambda)*prev-beta*prev2);
        }
      }
    }
    console.log(eta,beta,path[36].L.toExponential(6));
  }
}
close(trace(2/9,0)[36].y,1.25);
assert.ok(trace(0.25,0)[36].L>6e7);
assert.ok(trace(0.25,0.63)[36].L<2e-6);

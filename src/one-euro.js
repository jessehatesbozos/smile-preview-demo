/* Adapted unchanged from CTBot000/face-beautifier (MIT). */
export class OneEuroArray {
  constructor(size, { minCutoff = 1.2, beta = 0.012, dCutoff = 1.0 } = {}) {
    this.size = size;
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.x = new Float32Array(size);
    this.dx = new Float32Array(size);
    this.ready = false;
    this.lastTime = 0;
  }

  reset() {
    this.ready = false;
  }

  filter(sample, timeSec) {
    const { x, dx, size } = this;
    if (!this.ready) {
      for (let i = 0; i < size; i++) {
        x[i] = sample[i];
        dx[i] = 0;
      }
      this.ready = true;
      this.lastTime = timeSec;
      return x;
    }

    let dt = timeSec - this.lastTime;
    if (!(dt > 0) || dt > 0.2) dt = 1 / 60;
    this.lastTime = timeSec;
    const derivativeAlpha = alpha(this.dCutoff, dt);
    for (let i = 0; i < size; i++) {
      const rate = (sample[i] - x[i]) / dt;
      const derivative = dx[i] + derivativeAlpha * (rate - dx[i]);
      dx[i] = derivative;
      const a = alpha(this.minCutoff + this.beta * Math.abs(derivative), dt);
      x[i] += a * (sample[i] - x[i]);
    }
    return x;
  }
}

function alpha(cutoff, dt) {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

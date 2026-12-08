export function multiplyVector (m, v) {
  return [0, 1, 2].map((row) => m[row * 3] * v[0] + m[row * 3 + 1] * v[1] + m[row * 3 + 2] * v[2] + 0)
}

export function multiplyMatrices (a, b) {
  const out = []
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      out.push(a[row * 3] * b[col] + a[row * 3 + 1] * b[3 + col] + a[row * 3 + 2] * b[6 + col] + 0)
    }
  }
  return out
}

export function transpose (m) {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
}

export function nonZeroCount (home) {
  return home.filter((v) => v !== 0).length
}

/** A compact signature of a whole cube state, for equality checks. */
export function signature (state) {
  return state.map((c) => `${c.pos.join()}:${c.orient.join()}`).join('|')
}

export function turnsOfU (count) {
  return Array(count).fill({ face: 'U', turns: 1 })
}

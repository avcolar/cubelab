/**
 * The 21 PLL cases. Names and move sequences are from
 * https://cubeathon.com/algorithms/pll (used at the project owner's request and
 * on their responsibility; see that site's terms). Algorithms are written for the
 * last layer on top. `corners` and `edges` are the number of last-layer pieces
 * each algorithm moves; the tests check them, and the first-two-layers and
 * orientation invariants, against the cube logic.
 */
export const PLL_CASES = Object.freeze([
  { id: 'ua', name: 'Ua', group: 'Edge permutations', corners: 0, edges: 3, solution: "R U' R U R U R U' R' U' R2" },
  { id: 'ub', name: 'Ub', group: 'Edge permutations', corners: 0, edges: 3, solution: "R2 U R U R' U' R' U' R' U R'" },
  { id: 'h', name: 'H', group: 'Edge permutations', corners: 0, edges: 4, solution: 'M2 U M2 U2 M2 U M2' },
  { id: 'z', name: 'Z', group: 'Edge permutations', corners: 0, edges: 4, solution: "M2 U M2 U M' U2 M2 U2 M'" },
  { id: 'aa', name: 'Aa', group: 'Corner permutations', corners: 3, edges: 0, solution: "x R' U R' D2 R U' R' D2 R2 x'" },
  { id: 'ab', name: 'Ab', group: 'Corner permutations', corners: 3, edges: 0, solution: "x R2 D2 R U R' D2 R U' R x'" },
  { id: 'e', name: 'E', group: 'Corner permutations', corners: 4, edges: 0, solution: "x' R U' R' D R U R' D' R U R' D R U' R' D' x" },
  { id: 't', name: 'T', group: 'Adjacent swaps', corners: 2, edges: 2, solution: "R U R' U' R' F R2 U' R' U' R U R' F'" },
  { id: 'f', name: 'F', group: 'Adjacent swaps', corners: 2, edges: 2, solution: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R" },
  { id: 'ja', name: 'Ja', group: 'Adjacent swaps', corners: 2, edges: 2, solution: "x R2 F R F' R U2 r' U r U2 x'" },
  { id: 'jb', name: 'Jb', group: 'Adjacent swaps', corners: 2, edges: 2, solution: "R U R' F' R U R' U' R' F R2 U' R'" },
  { id: 'ra', name: 'Ra', group: 'Adjacent swaps', corners: 2, edges: 2, solution: "R U' R' U' R U R D R' U' R D' R' U2 R'" },
  { id: 'rb', name: 'Rb', group: 'Adjacent swaps', corners: 2, edges: 2, solution: "R2 F R U R U' R' F' R U2 R' U2 R" },
  { id: 'v', name: 'V', group: 'Diagonal swaps', corners: 2, edges: 2, solution: "R' U R' U' y R' F' R2 U' R' U R' F R F" },
  { id: 'y', name: 'Y', group: 'Diagonal swaps', corners: 2, edges: 2, solution: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
  { id: 'na', name: 'Na', group: 'Diagonal swaps', corners: 2, edges: 2, solution: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'" },
  { id: 'nb', name: 'Nb', group: 'Diagonal swaps', corners: 2, edges: 2, solution: "R' U R U' R' F' U' F R U R' F R' F' R U' R" },
  { id: 'ga', name: 'Ga', group: 'G permutations', corners: 3, edges: 3, solution: "R2 U R' U R' U' R U' R2 U' D R' U R D'" },
  { id: 'gb', name: 'Gb', group: 'G permutations', corners: 3, edges: 3, solution: "R' U' R U D' R2 U R' U R U' R U' R2 D" },
  { id: 'gc', name: 'Gc', group: 'G permutations', corners: 3, edges: 3, solution: "R2 U' R U' R U R' U R2 U D' R U' R' D" },
  { id: 'gd', name: 'Gd', group: 'G permutations', corners: 3, edges: 3, solution: "R U R' U' D R2 U' R U' R' U R' U R2 D'" }
])
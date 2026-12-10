import { nameCases } from './caseNames.js'

const SINGULARS = Object.freeze({"T-Shapes": "T-Shape", "Squares": "Square", "C-Shapes": "C-Shape", "W-Shapes": "W-Shape", "Corners Oriented": "Corner Oriented", "P-Shapes": "P-Shape", "I-Shapes": "I-Shape", "Fish Shapes": "Fish Shape", "Knight Move Shapes": "Knight Move Shape", "Awkward Shapes": "Awkward Shape", "Small L-Shapes": "Small L-Shape", "Lightning Bolts": "Lightning Bolt", "Dot Cases": "Dot"})

/**
 * 57 OLL cases. Algorithms are standard speedcubing notation, written for the last layer on
 * top. `group` is the shape name shown in the Learn list; the array is in display order.
 * Tests check first-two-layer and last-layer invariants against cube logic, and that each
 * group's oriented-edge/corner counts are consistent.
 */
export const OLL_CASES = Object.freeze(nameCases([
  { id: 'oll-21', name: 'H', group: 'All Edges Oriented (Cross)', solution: "R U2 R' U' R U R' U' R U' R'" },
  { id: 'oll-22', name: 'Pi', group: 'All Edges Oriented (Cross)', solution: "R U2 R2 U' R2 U' R2 U2 R" },
  { id: 'oll-23', name: 'Headlights', group: 'All Edges Oriented (Cross)', solution: "R2 D R' U2 R D' R' U2 R'" },
  { id: 'oll-24', name: 'Chameleon', group: 'All Edges Oriented (Cross)', solution: "r U R' U' r' F R F'" },
  { id: 'oll-25', name: 'Bowtie', group: 'All Edges Oriented (Cross)', solution: "F' r U R' U' r' F R" },
  { id: 'oll-26', name: 'Anti-Sune', group: 'All Edges Oriented (Cross)', solution: "R U2 R' U' R U' R'" },
  { id: 'oll-27', name: 'Sune', group: 'All Edges Oriented (Cross)', solution: "R U R' U R U2 R'" },
  { id: 'oll-33', group: 'T-Shapes', solution: "R U R' U' R' F R F'" },
  { id: 'oll-45', group: 'T-Shapes', solution: "F R U R' U' F'" },
  { id: 'oll-05', group: 'Squares', solution: "r' U2 R U R' U r" },
  { id: 'oll-06', group: 'Squares', solution: "r U2 R' U' R U' r'" },
  { id: 'oll-34', group: 'C-Shapes', solution: "R U R2 U' R' F R U R U' F'" },
  { id: 'oll-46', group: 'C-Shapes', solution: "R' U' R' F R F' U R" },
  { id: 'oll-36', group: 'W-Shapes', solution: "R' U' R U' R' U R U R B' R' B" },
  { id: 'oll-38', group: 'W-Shapes', solution: "R U R' U R U' R' U' R' F R F'" },
  { id: 'oll-28', group: 'Corners Oriented', solution: "r U R' U' r' R U R U' R'" },
  { id: 'oll-57', group: 'Corners Oriented', solution: "R U R' U' M' U R U' r'" },
  { id: 'oll-31', group: 'P-Shapes', solution: "R' U' F U R U' R' F' R" },
  { id: 'oll-32', group: 'P-Shapes', solution: "R U B' U' R' U R B R'" },
  { id: 'oll-43', group: 'P-Shapes', solution: "R' U' F' U F R" },
  { id: 'oll-44', group: 'P-Shapes', solution: "f R U R' U' f'" },
  { id: 'oll-51', group: 'I-Shapes', solution: "f R U R' U' R U R' U' f'" },
  { id: 'oll-52', group: 'I-Shapes', solution: "R U R' U R U' B U' B' R'" },
  { id: 'oll-55', group: 'I-Shapes', solution: "R U2 R2 U' R U' R' U2 F R F'" },
  { id: 'oll-56', group: 'I-Shapes', solution: "F R U R' U' R F' r U R' U' r'" },
  { id: 'oll-09', group: 'Fish Shapes', solution: "R U R' U' R' F R2 U R' U' F'" },
  { id: 'oll-10', group: 'Fish Shapes', solution: "R U R' U R' F R F' R U2 R'" },
  { id: 'oll-35', group: 'Fish Shapes', solution: "R U2 R2 F R F' R U2 R'" },
  { id: 'oll-37', group: 'Fish Shapes', solution: "F R' F' R U R U' R'" },
  { id: 'oll-13', group: 'Knight Move Shapes', solution: "F U R U2 R' U' R U R' F'" },
  { id: 'oll-14', group: 'Knight Move Shapes', solution: "R' F R U R' F' R F U' F'" },
  { id: 'oll-15', group: 'Knight Move Shapes', solution: "r' U' r R' U' R U r' U r" },
  { id: 'oll-16', group: 'Knight Move Shapes', solution: "r U r' R U R' U' r U' r'" },
  { id: 'oll-29', group: 'Awkward Shapes', solution: "R U R' U' R U' R' F' U' F R U R'" },
  { id: 'oll-30', group: 'Awkward Shapes', solution: "F R' F R2 U' R' U' R U R' F2" },
  { id: 'oll-41', group: 'Awkward Shapes', solution: "R U R' U R U2 R' F R U R' U' F'" },
  { id: 'oll-42', group: 'Awkward Shapes', solution: "R' U' R U' R' U2 R F R U R' U' F'" },
  { id: 'oll-47', group: 'Small L-Shapes', solution: "R' U' R' F R F' R' F R F' U R" },
  { id: 'oll-48', group: 'Small L-Shapes', solution: "F R U R' U' R U R' U' F'" },
  { id: 'oll-49', group: 'Small L-Shapes', solution: "r U' r2 U r2 U r2 U' r" },
  { id: 'oll-50', group: 'Small L-Shapes', solution: "r' U r2 U' r2 U' r2 U r'" },
  { id: 'oll-53', group: 'Small L-Shapes', solution: "r' U' R U' R' U R U' R' U2 r" },
  { id: 'oll-54', group: 'Small L-Shapes', solution: "r U R' U R U' R' U R U2 r'" },
  { id: 'oll-07', group: 'Lightning Bolts', solution: "r U R' U R U2 r'" },
  { id: 'oll-08', group: 'Lightning Bolts', solution: "r' U' R U' R' U2 r" },
  { id: 'oll-11', group: 'Lightning Bolts', solution: "r U R' U R' F R F' R U2 r'" },
  { id: 'oll-12', group: 'Lightning Bolts', solution: "F R U R' U' F' U F R U R' U' F'" },
  { id: 'oll-39', group: 'Lightning Bolts', solution: "L F' L' U' L U F U' L'" },
  { id: 'oll-40', group: 'Lightning Bolts', solution: "R' F R U R' U' F' U R" },
  { id: 'oll-01', group: 'Dot Cases', solution: "R U2 R2 F R F' U2 R' F R F'" },
  { id: 'oll-02', group: 'Dot Cases', solution: "F R U R' U' F' f R U R' U' f'" },
  { id: 'oll-03', group: 'Dot Cases', solution: "f R U R' U' f' U' F R U R' U' F'" },
  { id: 'oll-04', group: 'Dot Cases', solution: "f R U R' U' f' U F R U R' U' F'" },
  { id: 'oll-17', group: 'Dot Cases', solution: "R U R' U R' F R F' U2 R' F R F'" },
  { id: 'oll-18', group: 'Dot Cases', solution: "r U R' U R U2 r2 U' R U' R' U2 r" },
  { id: 'oll-19', group: 'Dot Cases', solution: "r' R U R U R' U' r R2 F R F'" },
  { id: 'oll-20', group: 'Dot Cases', solution: "M U R U R' U' M2 U R U' r'" }
], SINGULARS))

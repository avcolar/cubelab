import { nameCases } from './caseNames.js'

const SINGULARS = Object.freeze({"Ready-to-Insert / Free Pairs": "Ready Pair", "Disconnected Pairs in the Top Layer": "Disconnected Pair", "Connected Pairs (Top Layer)": "Connected Pair", "Corner in Slot, Edge on Top": "Corner-in-Slot", "Edge in Slot, Corner on Top": "Edge-in-Slot", "Both Pieces in Slots": "Both-in-Slots"})

/**
 * F2L cases for one pair: the FRONT-RIGHT slot, with the cross and the other three pairs
 * already solved. Algorithms are written for white on the bottom; `slot` names the slot the
 * pair belongs in. `group` is where the corner and edge sit (checked by code in the tests); array order is display order. Tests check against cube logic.
 */
export const F2L_CASES = Object.freeze(nameCases([
  { id: 'f2l-21', group: 'Ready-to-Insert / Free Pairs', slot: 'FR', solution: "U R U' R'" },
  { id: 'f2l-22', group: 'Ready-to-Insert / Free Pairs', slot: 'FR', solution: "F' U F" },
  { id: 'f2l-23', group: 'Ready-to-Insert / Free Pairs', slot: 'FR', solution: "R2 U2 R' U' R U' R2" },
  { id: 'f2l-24', group: 'Ready-to-Insert / Free Pairs', slot: 'FR', solution: "F2 U2 F U F' U F2" },
  { id: 'f2l-01', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "F' U' F" },
  { id: 'f2l-02', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "U' R U R'" },
  { id: 'f2l-03', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "R U' R' U2 R U R'" },
  { id: 'f2l-04', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "U' R U2 R' U2 R U' R'" },
  { id: 'f2l-06', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "U R U' R' U' R U R'" },
  { id: 'f2l-09', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "U R U2 R' U R U' R'" },
  { id: 'f2l-11', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "U' F' U F U2 F' U' F" },
  { id: 'f2l-12', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "U F' U' F U2 F' U F" },
  { id: 'f2l-14', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "F' U2 F2 R' F' R" },
  { id: 'f2l-15', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "R U R' U2 R U' R'" },
  { id: 'f2l-16', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "R2 U2 F R2 F' U2 R2" },
  { id: 'f2l-20', group: 'Disconnected Pairs in the Top Layer', slot: 'FR', solution: "F' U' F U' F' U' F" },
  { id: 'f2l-05', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "R' U2 R2 U R2 U R" },
  { id: 'f2l-07', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "U' R U' R' U R U R'" },
  { id: 'f2l-08', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "R U2 R' U' R U R'" },
  { id: 'f2l-10', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "R U R' U2 R U' R' U R U' R'" },
  { id: 'f2l-13', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "R U' R' U2 F' U' F" },
  { id: 'f2l-17', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "F U2 F2 U' F2 U' F'" },
  { id: 'f2l-18', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "F2 U2 R' F' R U2 F2" },
  { id: 'f2l-19', group: 'Connected Pairs (Top Layer)', slot: 'FR', solution: "F2 U' F U' F' U2 F2" },
  { id: 'f2l-25', group: 'Corner in Slot, Edge on Top', slot: 'FR', solution: "R U R' U' R U R'" },
  { id: 'f2l-26', group: 'Corner in Slot, Edge on Top', slot: 'FR', solution: "R U' R' U R U' R'" },
  { id: 'f2l-27', group: 'Corner in Slot, Edge on Top', slot: 'FR', solution: "F' U' F U F' U' F" },
  { id: 'f2l-28', group: 'Corner in Slot, Edge on Top', slot: 'FR', solution: "F' U F U' F' U F" },
  { id: 'f2l-29', group: 'Corner in Slot, Edge on Top', slot: 'FR', solution: "R' F' R U R U' R' F" },
  { id: 'f2l-30', group: 'Corner in Slot, Edge on Top', slot: 'FR', solution: "U R U' R' F R' F' R" },
  { id: 'f2l-31', group: 'Edge in Slot, Corner on Top', slot: 'FR', solution: "R U R' U' R U R' U' R U R'" },
  { id: 'f2l-32', group: 'Edge in Slot, Corner on Top', slot: 'FR', solution: "U' R U R' U2 R U R'" },
  { id: 'f2l-33', group: 'Edge in Slot, Corner on Top', slot: 'FR', solution: "U R U' R' U2 R U' R'" },
  { id: 'f2l-34', group: 'Edge in Slot, Corner on Top', slot: 'FR', solution: "F' U F R U2 R'" },
  { id: 'f2l-35', group: 'Edge in Slot, Corner on Top', slot: 'FR', solution: "F' U' F U R U' R'" },
  { id: 'f2l-36', group: 'Edge in Slot, Corner on Top', slot: 'FR', solution: "R U R' F R' F' R" },
  { id: 'f2l-37', group: 'Both Pieces in Slots', slot: 'FR', solution: "R U' R' U R U2 R' U R U' R'" },
  { id: 'f2l-38', group: 'Both Pieces in Slots', slot: 'FR', solution: "R F U R U' R' F' U' R'" },
  { id: 'f2l-39', group: 'Both Pieces in Slots', slot: 'FR', solution: "R2 U2 R' U' R U' R' U2 R'" },
  { id: 'f2l-40', group: 'Both Pieces in Slots', slot: 'FR', solution: "R2 U2 F R2 F' U2 R' U R'" },
  { id: 'f2l-41', group: 'Both Pieces in Slots', slot: 'FR', solution: "R U F R U R' U' F' R'" }
], SINGULARS))

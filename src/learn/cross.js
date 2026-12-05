/**
 * Basic CROSS cases for the edge that belongs at the front-bottom slot (DF).
 * The other three cross edges are already solved. Solutions are written for a
 * cube with the cross colour on the bottom face; "front" is the face towards you.
 * `edge` records, for the shuffled cube, where the DF edge sits and which way
 * its cross-colour sticker faces. The tests check both against the cube logic.
 */
export const CROSS_CASES = Object.freeze([
  {
    id: 'front-right-slot',
    name: 'Front-right slot',
    description: 'The edge is in the middle layer, front right.',
    solution: 'F',
    edge: { position: [1, 0, 1], crossFacing: [1, 0, 0] }
  },
  {
    id: 'front-left-slot',
    name: 'Front-left slot',
    description: 'The edge is in the middle layer, front left.',
    solution: "F'",
    edge: { position: [-1, 0, 1], crossFacing: [-1, 0, 0] }
  },
  {
    id: 'top-front-up',
    name: 'Top front, cross colour up',
    description: 'The edge is on the top layer at the front, cross colour facing up.',
    solution: 'F2',
    edge: { position: [0, 1, 1], crossFacing: [0, 1, 0] }
  },
  {
    id: 'top-right-up',
    name: 'Top right, cross colour up',
    description: 'The edge is on the top layer at the right, cross colour facing up.',
    solution: 'U F2',
    edge: { position: [1, 1, 0], crossFacing: [0, 1, 0] }
  },
  {
    id: 'top-left-up',
    name: 'Top left, cross colour up',
    description: 'The edge is on the top layer at the left, cross colour facing up.',
    solution: "U' F2",
    edge: { position: [-1, 1, 0], crossFacing: [0, 1, 0] }
  },
  {
    id: 'top-back-up',
    name: 'Top back, cross colour up',
    description: 'The edge is on the top layer at the back, cross colour facing up.',
    solution: 'U2 F2',
    edge: { position: [0, 1, -1], crossFacing: [0, 1, 0] }
  },
  {
    id: 'top-front-facing',
    name: 'Top front, cross colour facing you',
    description: 'The edge is on the top layer at the front, cross colour facing the front.',
    solution: "U' R' F R",
    edge: { position: [0, 1, 1], crossFacing: [0, 0, 1] }
  }
])
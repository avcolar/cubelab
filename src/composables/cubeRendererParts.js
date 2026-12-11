import { CanvasTexture, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three'
import { FACE_NAMES, FACES } from '../cube/index.js'
import { THEME } from '../theme.js'

export const CUBELET_SIZE = 0.96
export const HALF_SIZE = CUBELET_SIZE / 2
export const STICKER_SIZE = 0.82
export const STICKER_RADIUS = 0.14
export const STICKER_CURVE_SEGMENTS = 6
export const LABEL_TEXTURE_SIZE = 64
export const FIELD_OF_VIEW = 40
export const BOUNDING_RADIUS = Math.sqrt(3) * 1.5
export const FIT_MARGIN = 1.1

export const VARIANTS = Object.freeze(['normal', 'dim'])

// FACE_AT_INDEX[axis * 2 + (sign > 0 ? 1 : 0)] is the face name at that position.
export const FACE_AT_INDEX = []
for (const face of FACE_NAMES) {
  const { axis, sign } = FACES[face]
  FACE_AT_INDEX[axis * 2 + (sign > 0 ? 1 : 0)] = face
}

// Opacity and brightness per style and variant. "dim" is used by the Whites highlight.
export const STYLE_SPECS = Object.freeze({
  grid: {
    transparent: false,
    normal: { sticker: 1, plastic: 1, shade: 1 },
    dim: { sticker: 1, plastic: 1, shade: 0.22 }
  },
  glass: {
    transparent: true,
    normal: { sticker: 0.6, plastic: 0.18, shade: 1 },
    dim: { sticker: 0.12, plastic: 0.04, shade: 1 }
  }
})

export function easeInOutQuad (t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

export function computeFitDistance (aspect) {
  const verticalHalf = (FIELD_OF_VIEW * Math.PI) / 360
  const horizontalHalf = Math.atan(Math.tan(verticalHalf) * aspect)
  return (BOUNDING_RADIUS * FIT_MARGIN) / Math.sin(Math.min(verticalHalf, horizontalHalf))
}
/** A rounded square in the XY plane, drawn counter-clockwise so it faces +z. */
export function createStickerGeometry () {
  const h = STICKER_SIZE / 2
  const r = STICKER_RADIUS
  const shape = new Shape()
  shape.moveTo(-h + r, -h)
  shape.lineTo(h - r, -h)
  shape.quadraticCurveTo(h, -h, h, -h + r)
  shape.lineTo(h, h - r)
  shape.quadraticCurveTo(h, h, h - r, h)
  shape.lineTo(-h + r, h)
  shape.quadraticCurveTo(-h, h, -h, h - r)
  shape.lineTo(-h, -h + r)
  shape.quadraticCurveTo(-h, -h, -h + r, -h)
  return new ShapeGeometry(shape, STICKER_CURVE_SEGMENTS)
}

export function createFaceMaterial (colorHex, opacity, shade, transparent) {
  const material = new MeshBasicMaterial({
    color: colorHex,
    transparent,
    opacity,
    depthWrite: !transparent,
    polygonOffset: !transparent,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  })
  material.color.multiplyScalar(shade)
  return material
}

/** Returns sets[style][variant] = { U, D, L, R, F, B, plastic }. */
export function buildMaterialSets (track) {
  const sets = {}
  for (const styleName of Object.keys(STYLE_SPECS)) {
    const spec = STYLE_SPECS[styleName]
    sets[styleName] = {}
    for (const variant of VARIANTS) {
      const level = spec[variant]
      const set = {}
      for (const face of FACE_NAMES) {
        set[face] = track(
          createFaceMaterial(THEME.stickers[face], level.sticker, level.shade, spec.transparent)
        )
      }
      set.plastic = track(
        createFaceMaterial(THEME.plastic, level.plastic, level.shade, spec.transparent)
      )
      sets[styleName][variant] = set
    }
  }
  return sets
}

// Shared across renderer instances so remounts skip canvas redraws. Never disposed:
// a disposed texture would be re-uploaded lazily, but keeping it avoids the churn.
const labelMaterials = new Map()

export function createLabelMaterial (text) {
  const cached = labelMaterials.get(text)
  if (cached !== undefined) {
    return cached
  }
  const canvas = document.createElement('canvas')
  canvas.width = LABEL_TEXTURE_SIZE
  canvas.height = LABEL_TEXTURE_SIZE
  const context = canvas.getContext('2d')
  if (context === null) {
    throw new Error('2D canvas context is unavailable.')
  }
  const centre = LABEL_TEXTURE_SIZE / 2
  context.font = `bold ${Math.round(LABEL_TEXTURE_SIZE * 0.62)}px sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineJoin = 'round'
  context.lineWidth = LABEL_TEXTURE_SIZE * 0.1
  context.strokeStyle = '#000000'
  context.fillStyle = '#ffffff'
  context.strokeText(text, centre, centre)
  context.fillText(text, centre, centre)
  const texture = new CanvasTexture(canvas)
  const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  labelMaterials.set(text, material)
  return material
}

/**
 * Creates a mesh lying just outside one face of a cubelet, in its local frame.
 * The geometry must lie in the XY plane facing +z.
 */
export function createFacePlane (geometry, material, face, distance) {
  const { axis, sign } = FACES[face]
  const plane = new Mesh(geometry, material)
  const offset = (HALF_SIZE + distance) * sign
  plane.position.set(
    axis === 0 ? offset : 0,
    axis === 1 ? offset : 0,
    axis === 2 ? offset : 0
  )
  if (axis === 0) {
    plane.rotation.y = sign * (Math.PI / 2)
  } else if (axis === 1) {
    plane.rotation.x = -sign * (Math.PI / 2)
  } else if (sign < 0) {
    plane.rotation.y = Math.PI
  }
  return plane
}

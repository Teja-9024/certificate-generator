'use client'

import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'

export type Align = 'left' | 'center' | 'right'
export type YRef = 'top' | 'bottom'

export type FieldSpec = {
  xPct: number               // 0..1 across image width
  yPct: number               // 0..1 vs chosen yRef
  yRef: YRef                 // 'top' like CSS top; 'bottom' like CSS bottom
  align: Align
  /** PREFERRED: percent of canvas height (0..1). Example: 0.04 ≈ 4% of height */
  sizePctH?: number
  /** Optional fallback: absolute px (used only if sizePctH is not provided) */
  size?: number
  /** Auto-fit within max width (uses starting size from sizePctH/size) */
  autoFit?: boolean
  /** max width to fit into, as % of canvas width (0..1). Used when autoFit=true */
  maxWidthPct?: number
  /** When autoFit=true, minimum font size as % of canvas height (if using sizePctH)
      or in px (if using size) */
  minSizePctH?: number
  minSize?: number

  color: string
  fontFamily: string
  fontWeight?: 'normal' | 'bold'
}

export type LayoutSpec = {
  backgroundPath: string
  name: FieldSpec
  courseName: FieldSpec
  date: FieldSpec
  certificateId: FieldSpec
}

export type CertificateTexts = {
  name: string
  courseName: string
  date: Date | string | null
  certificateId: string
}

type DrawCtx = {
  ctx: CanvasRenderingContext2D
  canvasW: number // logical drawing width (CSS px in preview, native px in export)
  canvasH: number
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src
    img.onload = () => resolve(img)
    img.onerror = reject
  })
}

function applyFont(ctx: CanvasRenderingContext2D, sizePx: number, family: string, weight: 'normal'|'bold'='normal') {
  ctx.font = `${weight} ${sizePx}px ${family}`
}

function measureText(ctx: CanvasRenderingContext2D, text: string) {
  const m = ctx.measureText(text)
  const ascent = m.actualBoundingBoxAscent ?? 0
  const descent = m.actualBoundingBoxDescent ?? 0
  const height = ascent + descent || parseInt((/(\d+)px/.exec(ctx.font)?.[1] ?? '0'), 10)
  return { width: m.width, height }
}

function fitSizeToWidthPx(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthPx: number,
  basePx: number,
  minPx: number,
  family: string,
  weight: 'normal'|'bold' = 'normal'
): number {
  let s = basePx
  while (s >= minPx) {
    applyFont(ctx, s, family, weight)
    if (ctx.measureText(text).width <= maxWidthPx) return s
    s -= 1
  }
  return minPx
}

function computeXY(
  ctx: CanvasRenderingContext2D,
  spec: FieldSpec,
  text: string,
  canvasW: number,
  canvasH: number
) {
  const { width, height } = measureText(ctx, text)

  let x = spec.xPct * canvasW
  if (spec.align === 'center') x -= width / 2
  if (spec.align === 'right')  x -= width

  let y: number
  if (spec.yRef === 'top') {
    y = spec.yPct * canvasH
  } else {
    // 'bottom' reference: distance from bottom edge
    const bottom = (1 - spec.yPct) * canvasH
    y = bottom - height
  }

  return { x, y }
}

async function canvasToBlob(
  canvas: HTMLCanvasElement,
  type = 'image/png',
  quality?: number
): Promise<Blob> {
  return new Promise((resolve) => canvas.toBlob(b => resolve(b as Blob), type, quality))
}

/** compute starting font size in PX from spec (prefers sizePctH) */
function getBaseSizePx(spec: FieldSpec, canvasH: number): number {
  if (spec.sizePctH != null) return Math.max(1, spec.sizePctH * canvasH)
  if (spec.size != null)    return spec.size
  return 14 // sensible default
}
function getMinSizePx(spec: FieldSpec, canvasH: number, basePx: number): number {
  if (spec.sizePctH != null && spec.minSizePctH != null) return Math.max(1, spec.minSizePctH * canvasH)
  if (spec.minSize != null) return spec.minSize
  return Math.max(8, Math.min(12, basePx))
}

export function useGenerateCertificate() {
  const [busy, setBusy] = useState(false)
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)

  const ensureOffscreen = () => {
    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas')
      offscreenRef.current.style.display = 'none'
      document.body.appendChild(offscreenRef.current)
    }
    return offscreenRef.current!
  }

  const drawField = ({ ctx, canvasW, canvasH }: DrawCtx, text: string, spec: FieldSpec) => {
    // start size (scaled by canvas height if sizePctH is used)
    const basePx = getBaseSizePx(spec, canvasH)
    const minPx  = getMinSizePx(spec, canvasH, basePx)
    const maxW   = (spec.maxWidthPct ?? 1) * canvasW

    const finalPx = spec.autoFit
      ? fitSizeToWidthPx(ctx, text, maxW, basePx, minPx, spec.fontFamily, spec.fontWeight ?? 'normal')
      : basePx

    applyFont(ctx, finalPx, spec.fontFamily, spec.fontWeight ?? 'normal')
    ctx.fillStyle = spec.color
    ctx.textBaseline = 'top' // matches our yRef math

    const { x, y } = computeXY(ctx, spec, text, canvasW, canvasH)
    ctx.fillText(text, x, y)
  }

  const drawAll = (
    ctx: CanvasRenderingContext2D,
    layout: LayoutSpec,
    texts: CertificateTexts,
    canvasW: number,
    canvasH: number
  ) => {
    const nameText  = texts.name ? texts.name[0].toUpperCase() + texts.name.slice(1) : ''
    const courseTxt = texts.courseName ?? ''
    const dateStr   = texts.date
      ? ((texts.date instanceof Date) ? texts.date : new Date(texts.date)).toLocaleDateString()
      : ''
    const certTxt   = texts.certificateId ?? ''

    const pack: DrawCtx = { ctx, canvasW, canvasH }

    if (nameText)  drawField(pack, nameText, layout.name)
    if (courseTxt) drawField(pack, courseTxt, layout.courseName)
    if (dateStr)   drawField(pack, dateStr, layout.date)
    if (certTxt)   drawField(pack, certTxt, layout.certificateId)
  }

  // PREVIEW — sharp canvas (DPR) but draw in CSS units so math == export
  const renderPreviewToCanvas = async (
    target: HTMLCanvasElement,
    cssWidth: number,
    layout: LayoutSpec,
    texts: CertificateTexts
  ) => {
    const img = await loadImage(layout.backgroundPath)
    // Ensure webfonts are ready (avoids preview/export mismatch)
    // @ts-ignore
    if (document?.fonts?.ready) await (document as any).fonts.ready

    const iw = img.naturalWidth || img.width
    const ih = img.naturalHeight || img.height
    const aspect = iw / ih

    const cssW = cssWidth
    const cssH = Math.round(cssW / aspect)
    const dpr = Math.max(1, window.devicePixelRatio || 1)

    target.width = Math.round(cssW * dpr)
    target.height = Math.round(cssH * dpr)
    target.style.width = `${cssW}px`
    target.style.height = `${cssH}px`

    const ctx = target.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D not available')

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, target.width, target.height)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0) // draw using CSS coords

    ctx.drawImage(img, 0, 0, cssW, cssH)
    drawAll(ctx, layout, texts, cssW, cssH)
  }

  // EXPORT — native resolution (no downscale)
  const drawOriginal = async (layout: LayoutSpec, texts: CertificateTexts) => {
    const img = await loadImage(layout.backgroundPath)
    // @ts-ignore
    if (document?.fonts?.ready) await (document as any).fonts.ready

    const canvas = ensureOffscreen()
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D not available')

    const iw = img.naturalWidth || img.width
    const ih = img.naturalHeight || img.height

    canvas.width = iw
    canvas.height = ih

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, iw, ih)
    ctx.drawImage(img, 0, 0, iw, ih)

    drawAll(ctx, layout, texts, iw, ih)
    return canvas
  }

  const downloadPNG = async (opts: { fileName: string; layout: LayoutSpec; texts: CertificateTexts }) => {
    setBusy(true)
    try {
      const canvas = await drawOriginal(opts.layout, opts.texts)
      const blob = await canvasToBlob(canvas, 'image/png')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = opts.fileName.endsWith('.png') ? opts.fileName : `${opts.fileName}.png`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setBusy(false)
    }
  }

  const downloadPDF = async (opts: { fileName: string; layout: LayoutSpec; texts: CertificateTexts }) => {
    setBusy(true)
    try {
      const canvas = await drawOriginal(opts.layout, opts.texts)
      const pdf = await PDFDocument.create()
      const page = pdf.addPage([canvas.width, canvas.height])

      const blob = await canvasToBlob(canvas, 'image/png')
      const bytes = new Uint8Array(await blob.arrayBuffer())
      const png = await pdf.embedPng(bytes)
      page.drawImage(png, { x: 0, y: 0, width: canvas.width, height: canvas.height })

      const pdfBytes = await pdf.save()
      const outBlob = new Blob([pdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(outBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = opts.fileName.endsWith('.pdf') ? opts.fileName : `${opts.fileName}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setBusy(false)
    }
  }

  return { busy, renderPreviewToCanvas, downloadPNG, downloadPDF }
}

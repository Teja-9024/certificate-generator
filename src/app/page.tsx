'use client'

import { useGenerateCertificate, type LayoutSpec, type CertificateTexts } from '@/hooks/useCertGen'
import { useEffect, useRef, useState } from 'react'

export default function Home() {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [courseName, setCourseName] = useState('NextJS')
  const [certificateId, setCertificateId] = useState('CIGhasdas 345')

  // 👇 Positions are still percentages; font sizes now as % of image HEIGHT
  const LAYOUT: LayoutSpec = {
    backgroundPath: '/certificate.png',
    name: {
      xPct: 0.50,
      yPct: 0.50,      // adjust up/down here
      yRef: 'top',
      align: 'center',
      sizePctH: 0.040, // ~4% of height
      autoFit: false,
      maxWidthPct: 0.80,
      color: '#000',
      fontFamily: 'Brush Script MT, cursive',
      fontWeight: 'normal',
      minSizePctH: 0.020,
    },
    courseName: {
      xPct: 0.50,
      yPct: 0.64,
      yRef: 'top',
      align: 'center',
      sizePctH: 0.022, // ~2.2% of height
      autoFit: false,
      maxWidthPct: 0.90,
      color: '#000',
      fontFamily: 'Helvetica, Arial, sans-serif',
      fontWeight: 'bold',
      minSizePctH: 0.014,
    },
    date: {
      xPct: 0.33,
      yPct: 0.15,      // bottom ref → moves up/down from bottom
      yRef: 'bottom',
      align: 'left',
      sizePctH: 0.020, // ~2% of height
      autoFit: false,
      maxWidthPct: 0.25,
      color: '#000',
      fontFamily: 'Helvetica, Arial, sans-serif',
      fontWeight: 'normal',
      minSizePctH: 0.014,
    },
    certificateId: {
      xPct: 0.56,
      yPct: 0.036,
      yRef: 'bottom',
      align: 'left',
      sizePctH: 0.018, // ~1.8% of height
      autoFit: false,
      maxWidthPct: 0.35,
      color: '#000',
      fontFamily: 'Helvetica, Arial, sans-serif',
      fontWeight: 'bold',
      minSizePctH: 0.012,
    },
  }

  const CERT_TEXTS: CertificateTexts = {
    name,
    courseName,
    date: date ? new Date(date) : null,
    certificateId,
  }

  const { busy, renderPreviewToCanvas, downloadPNG, downloadPDF } =
    useGenerateCertificate()

  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const PREVIEW_WIDTH = 720 // arbitrary CSS width; layout scales perfectly

  useEffect(() => {
    (async () => {
      if (!previewRef.current) return
      await renderPreviewToCanvas(previewRef.current, PREVIEW_WIDTH, LAYOUT, CERT_TEXTS)
    })()
  }, [name, date, courseName, certificateId])

  useEffect(() => {
    (async () => {
      if (!previewRef.current) return
      await renderPreviewToCanvas(previewRef.current, PREVIEW_WIDTH, LAYOUT, {
        name: '', courseName: '', date: null, certificateId: ''
      })
    })()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">TELCO LEARN Certificate Generator</h1>
          <p className="text-lg text-gray-600">Generate your certificate of completion</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[30%_70%] gap-10">
          {/* Form */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Certificate Details</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Recipient Name</label>
                <input value={name} onChange={e=>setName(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Course Name</label>
                <input value={courseName} onChange={e=>setCourseName(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Completion Date</label>
                <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Certificate ID</label>
                <input value={certificateId} onChange={e=>setCertificateId(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => downloadPNG({ fileName: `telco-learn-certificate-${name}.png`, layout: LAYOUT, texts: CERT_TEXTS })}
                  disabled={!name || !date || busy}
                  className="w-full bg-blue-600 text-white py-3 rounded-md disabled:opacity-60"
                >
                  Download PNG (Original Size)
                </button>
                <button
                  onClick={() => downloadPDF({ fileName: `telco-learn-certificate-${name}.pdf`, layout: LAYOUT, texts: CERT_TEXTS })}
                  disabled={!name || !date || busy}
                  className="w-full bg-emerald-600 text-white py-3 rounded-md disabled:opacity-60"
                >
                  Download PDF (Same Size)
                </button>
              </div>
            </div>
          </div>

          {/* Canvas Preview (crisp) */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Preview</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex justify-center">
              <canvas ref={previewRef} />
            </div>
            <p className="text-sm text-gray-500 text-center mt-4">
              Preview = Export (font-size uses % of height, so scale is identical).
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

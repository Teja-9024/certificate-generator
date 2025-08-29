'use client'

import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'

export default function Home() {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [courseName, setCourseName] = useState('NextJS')
  const [certificateId, setCertificateId] = useState('CIGhasdas 345')
  const certificateRef = useRef<HTMLDivElement>(null)

  const downloadCertificate = async () => {
    if (!certificateRef.current) return

    try {
      const canvas = await html2canvas(certificateRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        allowTaint: true
      })

      const link = document.createElement('a')
      link.download = `telco-learn-certificate-${name}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (error) {
      console.error('Error generating certificate:', error)
      alert('Error generating certificate. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            TELCO LEARN Certificate Generator
          </h1>
          <p className="text-lg text-gray-600">
            Generate your certificate of completion
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Certificate Details
            </h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter recipient's full name"
                />
              </div>

              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                  Completion Date
                </label>
                <input
                  type="date"
                  id="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={downloadCertificate}
                disabled={!name || !date}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Download Certificate
              </button>
            </div>
          </div>

          {/* Preview Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Preview
            </h2>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <div
                ref={certificateRef}
                className="relative w-full max-w-md mx-auto"
                style={{ aspectRatio: '1.4' }}
              >
                <img
                  src="/certificate.png"
                  alt="TELCO LEARN Certificate Template"
                  className="w-full h-full object-cover rounded-lg"
                />
                
                {/* Name overlay - positioned exactly over the center line */}
                {name && (
                  <div className="absolute top-[44%] left-1/2 transform -translate-x-1/2 text-[18px] font-bold text-black text-center">
                    {name}
                  </div>
                )}

                {courseName && (
                  <div className="absolute top-[64%] left-1/2 transform -translate-x-1/2 text-[12px] font-bold  text-center">
                    {courseName}
                  </div>
                )}
                
                {/* Date overlay - positioned exactly over the bottom-left line */}
                {date && (
                  <div className="absolute bottom-[12%] left-[29%] text-base text-black text-[12px]">
                    {new Date(date).toLocaleDateString()}
                  </div>
                )}

                {certificateId && (
                  <div className="absolute  left-[56%]  bottom-[2.5%] text-black text-[6.5px] font-bold p-0 m-0">
                    {certificateId}
                  </div>
                )}
              </div>
            </div>
            
            <p className="text-sm text-gray-500 text-center mt-4">
              This is a preview of how your certificate will look
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

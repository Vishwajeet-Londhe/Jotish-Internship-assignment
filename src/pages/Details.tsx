import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import CameraCapture from '../components/CameraCapture'
import SignatureCanvas from '../components/SignatureCanvas'

type EmployeeRow = [string, string, string, string, string, string]

function Details() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState<EmployeeRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)
  const [mergedImage, setMergedImage] = useState<string | null>(null)

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await fetch('https://backend.jotish.in/backend_dev/gettabledata.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'test', password: '123456' }),
        })
        const json = await res.json()
        const found = json.TABLE_DATA.data.find((row: EmployeeRow) => row[3] === id)
        setEmployee(found || null)
      } catch {
        setEmployee(null)
      } finally {
        setLoading(false)
      }
    }
    fetchEmployee()
  }, [id])

  const handlePhotoCapture = (imageData: string) => {
    setCapturedPhoto(imageData)
    setMergedImage(null)
  }

  const handleMerge = (merged: string) => {
    setMergedImage(merged)
    // Store in sessionStorage so Analytics page can access it
    sessionStorage.setItem(`audit_image_${id}`, merged)
  }

  const handleRetake = () => {
    setCapturedPhoto(null)
    setMergedImage(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Employee not found</p>
          <button onClick={() => navigate('/list')} className="text-indigo-600 hover:underline">
            Back to list
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/list')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">Employee Details</h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Employee Info Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-start gap-6 mb-8">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
              <span className="text-2xl font-bold text-indigo-600">
                {employee[0].split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{employee[0]}</h2>
              <p className="text-gray-500">{employee[1]}</p>
              <p className="text-sm text-gray-400 mt-1">ID: {employee[3]}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">City</p>
              <p className="text-lg font-medium text-gray-800">{employee[2]}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Start Date</p>
              <p className="text-lg font-medium text-gray-800">{employee[4]}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Salary</p>
              <p className="text-lg font-bold text-green-600">{employee[5]}</p>
            </div>
          </div>
        </div>

        {/* Identity Verification Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Identity Verification</h3>

          {mergedImage ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm">
                Photo and signature merged successfully!
              </div>
              <img
                src={mergedImage}
                alt="Merged audit image"
                className="max-w-lg rounded-lg border border-gray-200"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(`/analytics`)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  View Analytics
                </button>
                <button
                  onClick={handleRetake}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Retake Photo
                </button>
              </div>
            </div>
          ) : capturedPhoto ? (
            <div className="space-y-4">
              <SignatureCanvas backgroundImage={capturedPhoto} onMerge={handleMerge} />
              <button
                onClick={handleRetake}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Retake Photo
              </button>
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-500 mb-4">
                Capture a profile photo, then sign over it to verify identity.
              </p>
              <CameraCapture onCapture={handlePhotoCapture} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Details

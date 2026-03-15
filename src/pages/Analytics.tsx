import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CityMap from '../components/CityMap'

type EmployeeRow = [string, string, string, string, string, string]

function Analytics() {
  const navigate = useNavigate()
  const [data, setData] = useState<EmployeeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [auditImage, setAuditImage] = useState<string | null>(null)

  useEffect(() => {
    // Load audit image from sessionStorage (most recent one)
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)
      if (key?.startsWith('audit_image_')) {
        setAuditImage(sessionStorage.getItem(key))
        break
      }
    }

    const fetchData = async () => {
      try {
        const res = await fetch('https://backend.jotish.in/backend_dev/gettabledata.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'test', password: '123456' }),
        })
        const json = await res.json()
        setData(json.TABLE_DATA.data)
      } catch {
        // silently fail
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const cityData = computeSalaryByCity(data)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/list')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">Analytics Dashboard</h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total Employees</p>
            <p className="text-2xl font-bold text-gray-800">{data.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Cities</p>
            <p className="text-2xl font-bold text-indigo-600">{cityData.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Avg Salary</p>
            <p className="text-2xl font-bold text-green-600">
              ${data.length > 0
                ? Math.round(
                    data.reduce((sum, row) => sum + (parseFloat(row[5].replace(/[$,]/g, '')) || 0), 0) / data.length
                  ).toLocaleString()
                : '0'}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Highest Salary</p>
            <p className="text-2xl font-bold text-amber-600">
              ${data.length > 0
                ? Math.max(...data.map(row => parseFloat(row[5].replace(/[$,]/g, '')) || 0)).toLocaleString()
                : '0'}
            </p>
          </div>
        </div>

        {/* Audit Image Section */}
        {auditImage && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Audit Image (Photo + Signature)</h2>
              <button
                onClick={() => {
                  // Remove all audit images from sessionStorage
                  const keysToRemove: string[] = []
                  for (let i = 0; i < sessionStorage.length; i++) {
                    const key = sessionStorage.key(i)
                    if (key?.startsWith('audit_image_')) keysToRemove.push(key)
                  }
                  keysToRemove.forEach(k => sessionStorage.removeItem(k))
                  setAuditImage(null)
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete Image
              </button>
            </div>
            <img
              src={auditImage}
              alt="Merged audit"
              className="max-w-md rounded-lg border border-gray-200"
            />
          </div>
        )}

        {/* Salary Distribution Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Salary Distribution by City</h2>
          <SalaryChart data={cityData} />
        </div>

        {/* Geospatial City Map */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Employee Locations</h2>
          <p className="text-sm text-gray-500 mb-4">
            Circle size represents employee count. Click markers for details.
          </p>
          <CityMap cities={cityData} />
        </div>
      </div>
    </div>
  )
}

interface CityStats {
  city: string
  totalSalary: number
  count: number
  avgSalary: number
}

function computeSalaryByCity(data: EmployeeRow[]): CityStats[] {
  const map = new Map<string, { total: number; count: number }>()

  for (const row of data) {
    const city = row[2]
    const salary = parseFloat(row[5].replace(/[$,]/g, '')) || 0
    const existing = map.get(city) || { total: 0, count: 0 }
    existing.total += salary
    existing.count += 1
    map.set(city, existing)
  }

  return Array.from(map.entries())
    .map(([city, { total, count }]) => ({
      city,
      totalSalary: total,
      count,
      avgSalary: Math.round(total / count),
    }))
    .sort((a, b) => b.totalSalary - a.totalSalary)
}

function SalaryChart({ data }: { data: CityStats[] }) {
  const maxSalary = Math.max(...data.map(d => d.totalSalary))
  const chartWidth = 700
  const chartHeight = 300
  const barPadding = 8
  const barWidth = Math.min(60, (chartWidth - 80) / data.length - barPadding)
  const leftMargin = 80

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight + 60}`}
        className="w-full max-w-3xl"
      >
        {/* Y-axis grid lines and labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = chartHeight - frac * chartHeight
          const value = Math.round(frac * maxSalary)
          return (
            <g key={frac}>
              <line
                x1={leftMargin}
                y1={y}
                x2={chartWidth}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth="1"
              />
              <text
                x={leftMargin - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#9ca3af"
              >
                ${(value / 1000).toFixed(0)}k
              </text>
            </g>
          )
        })}

        {/* Bars */}
        {data.map((item, i) => {
          const barHeight = (item.totalSalary / maxSalary) * chartHeight
          const x = leftMargin + i * (barWidth + barPadding) + barPadding
          const y = chartHeight - barHeight

          return (
            <g key={item.city}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="4"
                fill="#4f46e5"
                opacity="0.85"
              >
                <title>{item.city}: ${item.totalSalary.toLocaleString()} (avg: ${item.avgSalary.toLocaleString()})</title>
              </rect>
              {/* City label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 16}
                textAnchor="middle"
                fontSize="9"
                fill="#6b7280"
                transform={`rotate(-30, ${x + barWidth / 2}, ${chartHeight + 16})`}
              >
                {item.city}
              </text>
              {/* Employee count on top */}
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize="9"
                fill="#6b7280"
              >
                {item.count}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="text-xs text-gray-400 mt-2">Numbers above bars = employee count per city</p>
    </div>
  )
}

export default Analytics

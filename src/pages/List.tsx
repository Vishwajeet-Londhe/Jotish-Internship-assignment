import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useVirtualScroll } from '../hooks/useVirtualScroll'

type EmployeeRow = [string, string, string, string, string, string]

const COLUMNS = ['Name', 'Position', 'City', 'ID', 'Start Date', 'Salary']
const ROW_HEIGHT = 52
const CONTAINER_HEIGHT = 600

function List() {
  const [data, setData] = useState<EmployeeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { logout } = useAuth()

  const { visibleItems, totalHeight, onScroll, containerRef } = useVirtualScroll({
    totalItems: data.length,
    itemHeight: ROW_HEIGHT,
    containerHeight: CONTAINER_HEIGHT,
    overscan: 5,
  })

  useEffect(() => {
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
        setError('Failed to fetch employee data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleRowClick = (row: EmployeeRow) => {
    const id = row[3]
    navigate(`/details/${id}`)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading employee data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-600">{error}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Employee List</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{data.length} employees</span>
            <span className="text-xs text-indigo-500 bg-indigo-50 px-2 py-1 rounded">
              Rendering {visibleItems.length} of {data.length} rows
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Sticky table header */}
          <div className="grid grid-cols-6 bg-gray-50 border-b border-gray-200">
            {COLUMNS.map((col) => (
              <div key={col} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {col}
              </div>
            ))}
          </div>

          {/* Virtualized scroll container */}
          <div
            ref={containerRef}
            onScroll={onScroll}
            style={{ height: CONTAINER_HEIGHT, overflow: 'auto' }}
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              {visibleItems.map(({ index, offsetTop }) => {
                const row = data[index]
                if (!row) return null
                return (
                  <div
                    key={index}
                    onClick={() => handleRowClick(row)}
                    className="grid grid-cols-6 hover:bg-indigo-50 cursor-pointer transition-colors border-b border-gray-100"
                    style={{
                      position: 'absolute',
                      top: offsetTop,
                      left: 0,
                      right: 0,
                      height: ROW_HEIGHT,
                    }}
                  >
                    <div className="px-6 py-4 text-sm font-medium text-gray-900 truncate">{row[0]}</div>
                    <div className="px-6 py-4 text-sm text-gray-600 truncate">{row[1]}</div>
                    <div className="px-6 py-4 text-sm text-gray-600 truncate">{row[2]}</div>
                    <div className="px-6 py-4 text-sm text-gray-400">{row[3]}</div>
                    <div className="px-6 py-4 text-sm text-gray-600">{row[4]}</div>
                    <div className="px-6 py-4 text-sm font-medium text-green-600">{row[5]}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default List

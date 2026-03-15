import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useVirtualScroll } from '../hooks/useVirtualScroll'

type EmployeeRow = [string, string, string, string, string, string]

const COLUMNS = ['Name', 'Position', 'City', 'ID', 'Start Date', 'Salary']
const ROW_HEIGHT = 52
const CONTAINER_HEIGHT = 600

function List() {
  const [data, setData] = useState<EmployeeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data
    const term = searchTerm.toLowerCase()
    return data.filter((row) =>
      row[0].toLowerCase().includes(term) ||
      row[1].toLowerCase().includes(term) ||
      row[2].toLowerCase().includes(term)
    )
  }, [data, searchTerm])

  const { visibleItems, totalHeight, onScroll, containerRef } = useVirtualScroll({
    totalItems: filteredData.length,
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
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search and stats bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="relative">
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, position, or city..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none w-80"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              {filteredData.length} of {data.length} employees
            </span>
            <span className="text-xs text-indigo-500 bg-indigo-50 px-2 py-1 rounded">
              Rendering {visibleItems.length} rows
            </span>
          </div>
        </div>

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
                const row = filteredData[index]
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

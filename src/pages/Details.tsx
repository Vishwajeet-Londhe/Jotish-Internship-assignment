import { useParams } from 'react-router-dom'

function Details() {
  const { id } = useParams<{ id: string }>()

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold">Employee Details - {id}</h1>
    </div>
  )
}

export default Details

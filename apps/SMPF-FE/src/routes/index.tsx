import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Portfolio</h1>
      <p className="text-lg text-gray-600 mb-8">This is a TanStack Start application with SSR and Tailwind CSS.</p>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Services:</h2>
        <ul className="space-y-2">
          <li className="flex items-center text-gray-700">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-3"></span>
            <span><strong>Frontend:</strong> SMPF-FE (TanStack Start) - Running on port 3010</span>
          </li>
          <li className="flex items-center text-gray-700">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-3"></span>
            <span><strong>Backend:</strong> SMPF-BE (FastAPI) - Running on port 8000</span>
          </li>
          <li className="flex items-center text-gray-700">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-3"></span>
            <span><strong>Lambda:</strong> SMPF-LD (Node.js Handlers) - Running on port 9000</span>
          </li>
        </ul>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Links:</h3>
        <ul className="space-y-2">
          <li>
            <a href="http://localhost:8000" target="_blank" rel="noopener noreferrer" 
               className="text-blue-600 hover:text-blue-800 hover:underline">
              Backend API →
            </a>
          </li>
          <li>
            <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer"
               className="text-blue-600 hover:text-blue-800 hover:underline">
              Backend API Docs →
            </a>
          </li>
          <li>
            <a href="http://localhost:9000/health" target="_blank" rel="noopener noreferrer"
               className="text-blue-600 hover:text-blue-800 hover:underline">
              Lambda Health Check →
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}


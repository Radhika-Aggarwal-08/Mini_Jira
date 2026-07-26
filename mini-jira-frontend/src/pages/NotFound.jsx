import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
        <Compass className="h-6 w-6" />
      </div>
      <p className="font-display text-6xl font-bold text-gray-900">404</p>
      <h1 className="mt-2 font-display text-lg font-semibold text-gray-800">Page not found</h1>
      <p className="mt-1 max-w-sm text-sm text-gray-500">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-white shadow-subtle hover:bg-primary-700"
      >
        Back to dashboard
      </Link>
    </div>
  )
}

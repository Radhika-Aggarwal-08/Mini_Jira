import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <p className="font-display text-6xl font-bold text-gray-900">401</p>
      <h1 className="mt-2 font-display text-lg font-semibold text-gray-800">Unauthorized</h1>
      <p className="mt-1 max-w-sm text-sm text-gray-500">
        You don't have permission to view this page, or your session has expired.
      </p>
      <Link
        to="/login"
        className="mt-6 inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-white shadow-subtle hover:bg-primary-700"
      >
        Sign in again
      </Link>
    </div>
  )
}

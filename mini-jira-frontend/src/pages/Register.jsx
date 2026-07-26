import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Boxes, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../hooks/useAuth'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Button } from '../components/ui/button'
import { FieldError } from '../components/FieldError'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/select'
import { Controller } from 'react-hook-form'

export default function Register() {
  const { register: registerUser } = useAuth()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      full_name: '',
      user_name: '',
      email: '',
      phone_number: '',
      password: '',
      role: 'member',
    },
  })

  const onSubmit = async (values) => {
    try {
      await registerUser(values)
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Could not create account')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50/60 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-card">
            <Boxes className="h-5 w-5" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-xl font-bold text-gray-900">Create your account</h1>
            <p className="mt-1 text-sm text-gray-500">Start organizing your team's work</p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-card">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" placeholder="Jane Doe" {...register('full_name', { required: 'Full name is required' })} />
              <FieldError message={errors.full_name?.message} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="user_name">Username</Label>
                <Input id="user_name" placeholder="jane.doe" {...register('user_name', { required: 'Required' })} />
                <FieldError message={errors.user_name?.message} />
              </div>
              <div>
                <Label htmlFor="phone_number">Phone number</Label>
                <Input
                  id="phone_number"
                  placeholder="9876543210"
                  {...register('phone_number', {
                    required: 'Required',
                    minLength: { value: 10, message: '10 digits' },
                    maxLength: { value: 10, message: '10 digits' },
                  })}
                />
                <FieldError message={errors.phone_number?.message} />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="jane@company.com"
                {...register('email', { required: 'Email is required', minLength: { value: 5, message: 'Too short' } })}
              />
              <FieldError message={errors.email?.message} />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 8 characters"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                })}
              />
              <FieldError message={errors.password?.message} />
            </div>

            <div>
              <Label htmlFor="role">Role</Label>
              <Controller
                name="role"
                control={control}
                rules={{ required: 'Role is required' }}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.role?.message} />
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create account
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

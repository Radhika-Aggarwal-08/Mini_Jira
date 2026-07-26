import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { Loader2, Phone, KeyRound, Mail, User as UserIcon, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { updatePhoneNumber, changePassword } from '../api/users'
import { useAuth } from '../hooks/useAuth'
import { PageHeader } from '../components/PageHeader'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Button } from '../components/ui/button'
import { Avatar } from '../components/ui/avatar'
import { FieldError } from '../components/FieldError'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog'

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false)
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)

  const phoneForm = useForm({ defaultValues: { phone_number: user?.phone_number || '' } })
  const passwordForm = useForm({ defaultValues: { password: '', new_password: '' } })

  const phoneMutation = useMutation({
    mutationFn: (values) => updatePhoneNumber(values.phone_number),
    onSuccess: async () => {
      toast.success('Phone number updated')
      setPhoneDialogOpen(false)
      await refreshUser()
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not update phone number'),
  })

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success('Password changed')
      setPasswordDialogOpen(false)
      passwordForm.reset()
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not change password'),
  })

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Profile" description="Your account information and security settings." />

      <Card>
        <CardHeader className="flex-row items-center gap-4 space-y-0">
          <Avatar name={user?.full_name || user?.user_name} size="lg" />
          <div>
            <CardTitle>{user?.full_name || '—'}</CardTitle>
            <CardDescription>@{user?.user_name}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <InfoRow icon={UserIcon} label="Full name" value={user?.full_name} />
          <InfoRow icon={Mail} label="Email" value={user?.email} />
          <InfoRow icon={Phone} label="Phone" value={user?.phone_number} />
          <InfoRow icon={ShieldCheck} label="Role" value={user?.role} capitalize />
        </CardContent>
      </Card>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button variant="secondary" className="flex-1" onClick={() => setPhoneDialogOpen(true)}>
          <Phone className="h-4 w-4" /> Update Phone
        </Button>
        <Button variant="secondary" className="flex-1" onClick={() => setPasswordDialogOpen(true)}>
          <KeyRound className="h-4 w-4" /> Change Password
        </Button>
      </div>

      {/* Update phone dialog */}
      <Dialog open={phoneDialogOpen} onOpenChange={setPhoneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update phone number</DialogTitle>
            <DialogDescription>Enter your new 10-digit phone number.</DialogDescription>
          </DialogHeader>
          <form onSubmit={phoneForm.handleSubmit((v) => phoneMutation.mutate(v))} noValidate>
            <Label htmlFor="phone_number">Phone number</Label>
            <Input
              id="phone_number"
              placeholder="9876543210"
              {...phoneForm.register('phone_number', {
                required: 'Phone number is required',
                minLength: { value: 10, message: '10 digits' },
                maxLength: { value: 10, message: '10 digits' },
              })}
            />
            <FieldError message={phoneForm.formState.errors.phone_number?.message} />
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setPhoneDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={phoneMutation.isPending}>
                {phoneMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Change password dialog */}
      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>Enter your current and new password.</DialogDescription>
          </DialogHeader>
          <form onSubmit={passwordForm.handleSubmit((v) => passwordMutation.mutate(v))} noValidate className="space-y-4">
            <div>
              <Label htmlFor="password">Current password</Label>
              <Input
                id="password"
                type="password"
                {...passwordForm.register('password', { required: 'Current password is required' })}
              />
              <FieldError message={passwordForm.formState.errors.password?.message} />
            </div>
            <div>
              <Label htmlFor="new_password">New password</Label>
              <Input
                id="new_password"
                type="password"
                {...passwordForm.register('new_password', {
                  required: 'New password is required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                })}
              />
              <FieldError message={passwordForm.formState.errors.new_password?.message} />
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setPasswordDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={passwordMutation.isPending}>
                {passwordMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value, capitalize }) {
  return (
    <div className="flex items-center gap-3 border-b border-gray-50 py-2.5 last:border-0">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 text-gray-500">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className={`text-sm font-medium text-gray-800 ${capitalize ? 'capitalize' : ''}`}>{value || '—'}</p>
      </div>
    </div>
  )
}

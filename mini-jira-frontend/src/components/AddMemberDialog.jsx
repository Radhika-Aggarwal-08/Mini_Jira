import { useForm, Controller } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Button } from './ui/button'
import { FieldError } from './FieldError'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select'
import { addProjectMember } from '../api/members'

export function AddMemberDialog({ open, onOpenChange, projectId }) {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { user_id: '', role: 'member' } })

  const mutation = useMutation({
    mutationFn: addProjectMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', String(projectId)] })
      toast.success('Member added')
      reset()
      onOpenChange(false)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not add member'),
  })

  const onSubmit = (values) => {
    mutation.mutate({ project_id: projectId, user_id: Number(values.user_id), role: values.role })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a member</DialogTitle>
          <DialogDescription>Enter the user's ID to add them to this project.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mb-4">
            <Label htmlFor="user_id">User ID</Label>
            <Input
              id="user_id"
              type="number"
              placeholder="e.g. 4"
              {...register('user_id', { required: 'User ID is required' })}
            />
            <FieldError message={errors.user_id?.message} />
          </div>

          <div className="mb-2">
            <Label htmlFor="role">Role</Label>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Add member
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

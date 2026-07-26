import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { Button } from './ui/button'
import { FieldError } from './FieldError'

export function ProjectFormDialog({ open, onOpenChange, project, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { name: '', description: '' } })

  useEffect(() => {
    if (open) {
      reset({ name: project?.name || '', description: project?.description || '' })
    }
  }, [open, project, reset])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{project ? 'Edit project' : 'New project'}</DialogTitle>
          <DialogDescription>
            {project ? 'Update the project name and description.' : 'Give your project a name your team will recognize.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mb-4">
            <Label htmlFor="name">Project name</Label>
            <Input
              id="name"
              placeholder="Website Redesign"
              {...register('name', {
                required: 'Project name is required',
                minLength: { value: 3, message: 'At least 3 characters' },
                maxLength: { value: 100, message: 'Keep it under 100 characters' },
              })}
            />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="mb-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="What is this project about?"
              {...register('description', { required: 'Add a short description' })}
            />
            <FieldError message={errors.description?.message} />
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {project ? 'Save changes' : 'Create project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

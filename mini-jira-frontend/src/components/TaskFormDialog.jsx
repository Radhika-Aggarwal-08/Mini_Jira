import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { Button } from './ui/button'
import { FieldError } from './FieldError'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select'

export function TaskFormDialog({ open, onOpenChange, task, projects = [], defaultProjectId, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      project_id: '',
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      assignee_id: '',
      due_date: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        project_id: task ? String(task.project_id) : defaultProjectId ? String(defaultProjectId) : '',
        title: task?.title || '',
        description: task?.description || '',
        status: task?.status || 'todo',
        priority: task?.priority || 'medium',
        assignee_id: task ? String(task.assignee_id) : '',
        due_date: task?.due_date ? task.due_date.slice(0, 10) : '',
      })
    }
  }, [open, task, defaultProjectId, reset])

  const submit = (values) => {
    onSubmit({
      project_id: Number(values.project_id),
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      assignee_id: Number(values.assignee_id),
      due_date: new Date(values.due_date).toISOString(),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? 'Edit task' : 'New task'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update task details.' : 'Add a task and assign it to a teammate.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="project_id">Project</Label>
            <Controller
              name="project_id"
              control={control}
              rules={{ required: 'Select a project' }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="project_id">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.project_id?.message} />
          </div>

          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Design the landing page"
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 3, message: 'At least 3 characters' },
              })}
            />
            <FieldError message={errors.title?.message} />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              placeholder="What needs to get done?"
              {...register('description', { required: 'Add a short description' })}
            />
            <FieldError message={errors.description?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todo">Todo</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="assignee_id">Assignee (User ID)</Label>
              <Input
                id="assignee_id"
                type="number"
                placeholder="e.g. 3"
                {...register('assignee_id', { required: 'Assignee is required' })}
              />
              <FieldError message={errors.assignee_id?.message} />
            </div>
            <div>
              <Label htmlFor="due_date">Due date</Label>
              <Input id="due_date" type="date" {...register('due_date', { required: 'Due date is required' })} />
              <FieldError message={errors.due_date?.message} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {task ? 'Save changes' : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

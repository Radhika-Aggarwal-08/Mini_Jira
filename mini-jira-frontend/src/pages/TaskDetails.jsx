import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Pencil, Trash2, CalendarDays, User, Flag } from 'lucide-react'
import { toast } from 'sonner'
import { getTask, updateTask, deleteTask } from '../api/tasks'
import { getProjects } from '../api/projects'
import { Card, CardContent } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Avatar } from '../components/ui/avatar'
import { Button } from '../components/ui/button'
import { Loader } from '../components/Loader'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { formatDate, STATUS_LABELS, STATUS_STYLES, PRIORITY_STYLES, isOverdue } from '../utils/format'
import { cn } from '../utils/cn'

export default function TaskDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: task, isLoading } = useQuery({ queryKey: ['task', id], queryFn: () => getTask(id) })
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: getProjects })

  const updateMutation = useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', id] })
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
      toast.success('Task updated')
      setEditOpen(false)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not update task'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
      toast.success('Task deleted')
      navigate('/tasks')
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not delete task'),
  })

  if (isLoading) return <Loader label="Loading task…" />
  if (!task) return null

  const overdue = task.status !== 'done' && isOverdue(task.due_date)

  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge className={STATUS_STYLES[task.status]} variant="outline">
                  {STATUS_LABELS[task.status] || task.status}
                </Badge>
                <Badge className={cn('border', PRIORITY_STYLES[task.priority])} variant="outline">
                  <Flag className="mr-1 h-3 w-3" /> {task.priority}
                </Badge>
                {overdue && <Badge variant="destructive">Overdue</Badge>}
              </div>
              <h1 className="font-display text-xl font-bold text-gray-900 sm:text-2xl">{task.title}</h1>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:bg-red-50 hover:text-red-600"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>

          <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
            {task.description || 'No description provided.'}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Reporter</p>
                <p className="text-sm font-medium text-gray-800">User #{task.reporter_id}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Avatar name={`User ${task.assignee_id}`} size="sm" />
              <div>
                <p className="text-xs text-gray-400">Assignee</p>
                <p className="text-sm font-medium text-gray-800">User #{task.assignee_id}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Due date</p>
                <p className={cn('text-sm font-medium', overdue ? 'text-red-500' : 'text-gray-800')}>
                  {formatDate(task.due_date)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <TaskFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        task={task}
        projects={projects}
        onSubmit={(values) => updateMutation.mutate({ id: task.id, ...values })}
        loading={updateMutation.isPending}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this task?"
        description="This task will be permanently removed."
        onConfirm={() => deleteMutation.mutate(task.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}

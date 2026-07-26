import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, ListChecks } from 'lucide-react'
import { toast } from 'sonner'
import { getAllTasks, createTask, updateTask } from '../api/tasks'
import { getProjects } from '../api/projects'
import { PageHeader } from '../components/PageHeader'
import { TaskCard } from '../components/TaskCard'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { Button } from '../components/ui/button'
import { Loader } from '../components/Loader'
import { EmptyState } from '../components/EmptyState'
import { cn } from '../utils/cn'

const COLUMNS = [
  { key: 'todo', label: 'Todo', statuses: ['todo', 'pending'], dot: 'bg-gray-400' },
  { key: 'in_progress', label: 'In Progress', statuses: ['in_progress'], dot: 'bg-blue-500' },
  { key: 'done', label: 'Done', statuses: ['done'], dot: 'bg-emerald-500' },
]

export default function Tasks() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [formOpen, setFormOpen] = useState(false)
  const [draggedTask, setDraggedTask] = useState(null)

  const { data: tasks = [], isLoading } = useQuery({ queryKey: ['all-tasks'], queryFn: getAllTasks })
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: getProjects })

  const grouped = useMemo(() => {
    const g = { todo: [], in_progress: [], done: [] }
    tasks.forEach((t) => {
      const col = COLUMNS.find((c) => c.statuses.includes(t.status))
      g[col ? col.key : 'todo'].push(t)
    })
    return g
  }, [tasks])

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
      toast.success('Task created')
      setFormOpen(false)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not create task'),
  })

  const moveMutation = useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not move task'),
  })

  const handleDrop = (columnKey) => {
    if (!draggedTask || draggedTask.status === columnKey) return
    moveMutation.mutate({
      id: draggedTask.id,
      project_id: draggedTask.project_id,
      title: draggedTask.title,
      description: draggedTask.description,
      status: columnKey,
      priority: draggedTask.priority,
      assignee_id: draggedTask.assignee_id,
      due_date: draggedTask.due_date,
    })
    setDraggedTask(null)
  }

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Drag cards across columns to update their status."
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" /> New Task
          </Button>
        }
      />

      {isLoading ? (
        <Loader label="Loading tasks…" />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tasks yet"
          description="Create a task to start tracking work."
          action={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" /> New Task
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => (
            <div
              key={col.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(col.key)}
              className="flex flex-col rounded-xl bg-gray-100/70 p-3"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={cn('h-2 w-2 rounded-full', col.dot)} />
                  <h3 className="text-sm font-semibold text-gray-700">{col.label}</h3>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-gray-500 shadow-subtle">
                  {grouped[col.key].length}
                </span>
              </div>

              <div className="flex min-h-[120px] flex-col gap-2.5">
                {grouped[col.key].map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    assigneeName={`User ${task.assignee_id}`}
                    draggable
                    onDragStart={() => setDraggedTask(task)}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <TaskFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        projects={projects}
        onSubmit={(values) => createMutation.mutate(values)}
        loading={createMutation.isPending}
      />
    </div>
  )
}

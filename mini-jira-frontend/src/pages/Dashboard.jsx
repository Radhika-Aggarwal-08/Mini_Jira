import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FolderKanban, ListChecks, CheckCircle2, Clock, ArrowRight, CalendarClock } from 'lucide-react'
import { getProjects } from '../api/projects'
import { getMyTasks } from '../api/tasks'
import { StatCard } from '../components/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Loader } from '../components/Loader'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { useAuth } from '../hooks/useAuth'
import { formatDate, isOverdue, PRIORITY_STYLES, STATUS_LABELS, STATUS_STYLES } from '../utils/format'
import { cn } from '../utils/cn'

export default function Dashboard() {
  const { user } = useAuth()

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  })

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: getMyTasks,
  })

  const isLoading = projectsLoading || tasksLoading

  const completedTasks = tasks.filter((t) => t.status === 'done')
  const pendingTasks = tasks.filter((t) => t.status !== 'done')
  const upcoming = [...tasks]
    .filter((t) => t.due_date && t.status !== 'done')
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 5)
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 5)

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.full_name?.split(' ')[0] || user?.user_name || ''}`}
        description="Here's what's happening across your work today."
      />

      {isLoading ? (
        <Loader label="Loading your dashboard…" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Projects" value={projects.length} icon={FolderKanban} tone="primary" />
            <StatCard label="Assigned Tasks" value={tasks.length} icon={ListChecks} tone="neutral" />
            <StatCard label="Completed Tasks" value={completedTasks.length} icon={CheckCircle2} tone="success" />
            <StatCard label="Pending Tasks" value={pendingTasks.length} icon={Clock} tone="warning" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Recent Tasks</CardTitle>
                <Link to="/tasks" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent>
                {recentTasks.length === 0 ? (
                  <EmptyState icon={ListChecks} title="No tasks yet" description="Tasks assigned to you will show up here." />
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {recentTasks.map((task) => (
                      <li key={task.id} className="flex items-center justify-between py-3">
                        <div className="min-w-0">
                          <Link to={`/tasks/${task.id}`} className="truncate text-sm font-medium text-gray-800 hover:text-primary">
                            {task.title}
                          </Link>
                          <p className="text-xs text-gray-400">{formatDate(task.due_date)}</p>
                        </div>
                        <Badge className={cn(STATUS_STYLES[task.status])} variant="outline">
                          {STATUS_LABELS[task.status] || task.status}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upcoming Deadlines</CardTitle>
              </CardHeader>
              <CardContent>
                {upcoming.length === 0 ? (
                  <EmptyState icon={CalendarClock} title="Nothing due soon" description="You're all caught up on deadlines." />
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {upcoming.map((task) => (
                      <li key={task.id} className="flex items-center justify-between py-3">
                        <div className="min-w-0">
                          <Link to={`/tasks/${task.id}`} className="truncate text-sm font-medium text-gray-800 hover:text-primary">
                            {task.title}
                          </Link>
                          <p className={cn('text-xs', isOverdue(task.due_date) ? 'font-medium text-red-500' : 'text-gray-400')}>
                            {formatDate(task.due_date)}
                          </p>
                        </div>
                        <Badge className={cn('border', PRIORITY_STYLES[task.priority])} variant="outline">
                          {task.priority}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

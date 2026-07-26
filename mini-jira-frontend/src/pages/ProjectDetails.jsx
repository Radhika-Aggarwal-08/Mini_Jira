import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ListChecks, Users, CalendarDays, UserCircle, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { getProject } from '../api/projects'
import { getAllTasks } from '../api/tasks'
import { getProjectMembers, removeProjectMember } from '../api/members'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Avatar } from '../components/ui/avatar'
import { Button } from '../components/ui/button'
import { Loader } from '../components/Loader'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { AddMemberDialog } from '../components/AddMemberDialog'
import { useAuth } from '../hooks/useAuth'
import { formatDate, STATUS_LABELS, STATUS_STYLES, PRIORITY_STYLES } from '../utils/format'
import { cn } from '../utils/cn'

export default function ProjectDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [addMemberOpen, setAddMemberOpen] = useState(false)
  const [removingMember, setRemovingMember] = useState(null)

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => getProject(id),
  })

  const { data: allTasks = [] } = useQuery({ queryKey: ['all-tasks'], queryFn: getAllTasks })
  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ['project-members', id],
    queryFn: () => getProjectMembers(id),
  })

  const removeMutation = useMutation({
    mutationFn: removeProjectMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', id] })
      toast.success('Member removed')
      setRemovingMember(null)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not remove member'),
  })

  if (isLoading) return <Loader label="Loading project…" />
  if (!project) return <EmptyState title="Project not found" description="It may have been deleted." />

  const isOwner = project.owner_id === user?.id
  const projectTasks = allTasks.filter((t) => t.project_id === Number(id))

  return (
    <div>
      <button
        onClick={() => navigate('/projects')}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </button>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">{project.description}</p>
        </div>
        <Badge variant={isOwner ? 'default' : 'secondary'}>{isOwner ? 'Owner' : 'Member'}</Badge>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center gap-3 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <ListChecks className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total tasks</p>
                  <p className="font-display text-lg font-bold text-gray-900">{projectTasks.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Members</p>
                  <p className="font-display text-lg font-bold text-gray-900">{members.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Created</p>
                  <p className="font-display text-lg font-bold text-gray-900">{formatDate(project.created_at, 'MMM d')}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>About this project</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-gray-600">{project.description || 'No description provided.'}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                <UserCircle className="h-4 w-4" /> Owned by {isOwner ? 'you' : `user #${project.owner_id}`}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          {projectTasks.length === 0 ? (
            <EmptyState icon={ListChecks} title="No tasks in this project" description="Tasks created for this project will show up here." />
          ) : (
            <div className="space-y-2">
              {projectTasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/tasks/${task.id}`}
                  className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-4 shadow-subtle transition-shadow hover:shadow-card"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800">{task.title}</p>
                    <p className="text-xs text-gray-400">Due {formatDate(task.due_date)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge className={cn('border', PRIORITY_STYLES[task.priority])} variant="outline">
                      {task.priority}
                    </Badge>
                    <Badge className={STATUS_STYLES[task.status]} variant="outline">
                      {STATUS_LABELS[task.status] || task.status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members">
          <div className="mb-4 flex justify-end">
            {isOwner && (
              <Button size="sm" onClick={() => setAddMemberOpen(true)}>
                <Plus className="h-4 w-4" /> Add member
              </Button>
            )}
          </div>

          {membersLoading ? (
            <Loader />
          ) : members.length === 0 ? (
            <EmptyState icon={Users} title="No members yet" description="Add teammates to collaborate on this project." />
          ) : (
            <Card>
              <div className="divide-y divide-gray-100">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={`User ${m.user_id}`} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">User #{m.user_id}</p>
                        <p className="text-xs text-gray-400">Joined {formatDate(m.joined_at)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">{m.role}</Badge>
                      {isOwner && (
                        <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setRemovingMember(m)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <AddMemberDialog open={addMemberOpen} onOpenChange={setAddMemberOpen} projectId={Number(id)} />

      <ConfirmDialog
        open={!!removingMember}
        onOpenChange={(v) => !v && setRemovingMember(null)}
        title="Remove this member?"
        description="They will lose access to this project immediately."
        onConfirm={() => removeMutation.mutate({ projectId: id, userId: removingMember.user_id })}
        loading={removeMutation.isPending}
      />
    </div>
  )
}

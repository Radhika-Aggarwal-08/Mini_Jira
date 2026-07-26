import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { getProjects } from '../api/projects'
import { getProjectMembers, updateMemberRole, removeProjectMember } from '../api/members'
import { PageHeader } from '../components/PageHeader'
import { Card } from '../components/ui/card'
import { Avatar } from '../components/ui/avatar'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/select'
import { Loader } from '../components/Loader'
import { EmptyState } from '../components/EmptyState'
import { AddMemberDialog } from '../components/AddMemberDialog'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { formatDate } from '../utils/format'
import { useAuth } from '../hooks/useAuth'

export default function Members() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [removing, setRemoving] = useState(null)

  const { data: projects = [], isLoading: projectsLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjects })

  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(String(projects[0].id))
    }
  }, [projects, selectedProjectId])

  const selectedProject = projects.find((p) => String(p.id) === selectedProjectId)
  const isOwner = selectedProject && user && selectedProject.owner_id === user.id

  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ['project-members', selectedProjectId],
    queryFn: () => getProjectMembers(selectedProjectId),
    enabled: !!selectedProjectId,
  })

  const roleMutation = useMutation({
    mutationFn: updateMemberRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', selectedProjectId] })
      toast.success('Role updated')
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not update role'),
  })

  const removeMutation = useMutation({
    mutationFn: removeProjectMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', selectedProjectId] })
      toast.success('Member removed')
      setRemoving(null)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not remove member'),
  })

  return (
    <div>
      <PageHeader
        title="Members"
        description="Manage who has access to each project."
        action={
          isOwner && (
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Add member
            </Button>
          )
        }
      />

      {projectsLoading ? (
        <Loader />
      ) : projects.length === 0 ? (
        <EmptyState icon={Users} title="No projects yet" description="Create a project first, then invite teammates to it." />
      ) : (
        <>
          <div className="mb-5 max-w-xs">
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger>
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
          </div>

          {membersLoading ? (
            <Loader />
          ) : (
            <Card className="overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50/60 text-left text-xs uppercase tracking-wide text-gray-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Member</th>
                    <th className="px-5 py-3 font-medium">Joined</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    {isOwner && <th className="px-5 py-3 text-right font-medium">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {members.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10">
                        <EmptyState icon={Users} title="No members yet" description="Add teammates to this project." />
                      </td>
                    </tr>
                  ) : (
                    members.map((m) => (
                      <tr key={m.id}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={`User ${m.user_id}`} size="sm" />
                            <div>
                              <p className="font-medium text-gray-800">User #{m.user_id}</p>
                              <p className="text-xs text-gray-400">ID {m.user_id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-500">{formatDate(m.joined_at)}</td>
                        <td className="px-5 py-3.5">
                          {isOwner ? (
                            <Select
                              value={m.role}
                              onValueChange={(role) => roleMutation.mutate({ projectId: selectedProjectId, userId: m.user_id, role })}
                            >
                              <SelectTrigger className="h-8 w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="member">Member</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge variant="secondary">{m.role}</Badge>
                          )}
                        </td>
                        {isOwner && (
                          <td className="px-5 py-3.5 text-right">
                            <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setRemoving(m)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      {selectedProjectId && <AddMemberDialog open={addOpen} onOpenChange={setAddOpen} projectId={Number(selectedProjectId)} />}

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(v) => !v && setRemoving(null)}
        title="Remove this member?"
        description="They will lose access to this project immediately."
        onConfirm={() => removeMutation.mutate({ projectId: selectedProjectId, userId: removing.user_id })}
        loading={removeMutation.isPending}
      />
    </div>
  )
}

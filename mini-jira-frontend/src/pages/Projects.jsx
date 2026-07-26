import { useState } from 'react'
import { useQuery, useQueries, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, FolderKanban } from 'lucide-react'
import { toast } from 'sonner'
import { getProjects, createProject, updateProject, deleteProject } from '../api/projects'
import { getProjectMembers } from '../api/members'
import { getAllTasks } from '../api/tasks'
import { PageHeader } from '../components/PageHeader'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectFormDialog } from '../components/ProjectFormDialog'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Button } from '../components/ui/button'
import { EmptyState } from '../components/EmptyState'
import { SkeletonCardGrid } from '../components/Skeleton'
import { useAuth } from '../hooks/useAuth'

export default function Projects() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [deletingProject, setDeletingProject] = useState(null)

  const { data: projects = [], isLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjects })
  const { data: allTasks = [] } = useQuery({ queryKey: ['all-tasks'], queryFn: getAllTasks })

  const memberQueries = useQueries({
    queries: projects.map((p) => ({
      queryKey: ['project-members', p.id],
      queryFn: () => getProjectMembers(p.id),
      enabled: !!p.id,
    })),
  })

  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project created')
      setFormOpen(false)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not create project'),
  })

  const updateMutation = useMutation({
    mutationFn: updateProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project updated')
      setFormOpen(false)
      setEditingProject(null)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not update project'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted')
      setDeletingProject(null)
    },
    onError: (err) => toast.error(err?.response?.data?.detail || 'Could not delete project'),
  })

  const handleSubmit = (values) => {
    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, ...values })
    } else {
      createMutation.mutate(values)
    }
  }

  return (
    <div className="relative pb-16">
      <PageHeader
        title="Projects"
        description="Every project you own, in one place."
        action={
          <Button
            onClick={() => {
              setEditingProject(null)
              setFormOpen(true)
            }}
            className="hidden sm:inline-flex"
          >
            <Plus className="h-4 w-4" /> New Project
          </Button>
        }
      />

      {isLoading ? (
        <SkeletonCardGrid />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start organizing tasks."
          action={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" /> New Project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              ownerName={user?.full_name || user?.user_name}
              memberCount={memberQueries[idx]?.data?.length || 0}
              taskCount={allTasks.filter((t) => t.project_id === project.id).length}
              onEdit={(p) => {
                setEditingProject(p)
                setFormOpen(true)
              }}
              onDelete={(p) => setDeletingProject(p)}
            />
          ))}
        </div>
      )}

      <button
        onClick={() => {
          setEditingProject(null)
          setFormOpen(true)
        }}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-popover transition-transform hover:scale-105 sm:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>

      <ProjectFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        project={editingProject}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deletingProject}
        onOpenChange={(v) => !v && setDeletingProject(null)}
        title="Delete this project?"
        description={`"${deletingProject?.name}" and its data will be permanently removed. This can't be undone.`}
        onConfirm={() => deleteMutation.mutate(deletingProject.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}

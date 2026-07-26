import { useNavigate } from 'react-router-dom'
import { Users, ListChecks, Pencil, Trash2, Eye } from 'lucide-react'
import { Card, CardContent, CardHeader } from './ui/card'
import { Button } from './ui/button'
import { Avatar } from './ui/avatar'

export function ProjectCard({ project, ownerName, memberCount = 0, taskCount = 0, onEdit, onDelete }) {
  const navigate = useNavigate()

  return (
    <Card className="flex flex-col transition-shadow hover:shadow-popover">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-gray-900 line-clamp-1">
            {project.name}
          </h3>
          <Avatar name={ownerName} size="sm" />
        </div>
        <p className="line-clamp-2 text-sm text-gray-500">{project.description || 'No description provided.'}</p>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-2">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> {memberCount} members
          </span>
          <span className="flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" /> {taskCount} tasks
          </span>
        </div>

        <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
          <Button variant="secondary" size="sm" className="flex-1" onClick={() => navigate(`/projects/${project.id}`)}>
            <Eye className="h-3.5 w-3.5" /> View
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit?.(project)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => onDelete?.(project)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

import api from './axios'

// GET /project-members/{project_id}
export const getProjectMembers = async (projectId) => {
  const { data } = await api.get(`/project-members/${projectId}`)
  return data
}

// POST /project-members/
export const addProjectMember = async ({ project_id, user_id, role }) => {
  const { data } = await api.post('/project-members/', { project_id, user_id, role })
  return data
}

// PUT /project-members/{project_id}/{user_id}
export const updateMemberRole = async ({ projectId, userId, role }) => {
  const { data } = await api.put(`/project-members/${projectId}/${userId}`, { role })
  return data
}

// DELETE /project-members/{project_id}/{user_id}
export const removeProjectMember = async ({ projectId, userId }) => {
  const { data } = await api.delete(`/project-members/${projectId}/${userId}`)
  return data
}

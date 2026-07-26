import api from './axios'

// GET /projects/ -> projects owned by the current user
export const getProjects = async () => {
  const { data } = await api.get('/projects/')
  return data
}

// GET /projects/{id}
export const getProject = async (id) => {
  const { data } = await api.get(`/projects/${id}`)
  return data
}

// POST /projects/
export const createProject = async (payload) => {
  const { data } = await api.post('/projects/', payload)
  return data
}

// PUT /projects/{id}
export const updateProject = async ({ id, ...payload }) => {
  const { data } = await api.put(`/projects/${id}`, payload)
  return data
}

// DELETE /projects/{id}
export const deleteProject = async (id) => {
  const { data } = await api.delete(`/projects/${id}`)
  return data
}

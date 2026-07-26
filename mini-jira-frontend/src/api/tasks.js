import api from './axios'

// GET /tasks/ -> tasks assigned to the current user
export const getMyTasks = async () => {
  const { data } = await api.get('/tasks/')
  return data
}

// GET /tasks/all -> every task across all projects
export const getAllTasks = async () => {
  const { data } = await api.get('/tasks/all')
  return data
}

// GET /tasks/{id}
export const getTask = async (id) => {
  const { data } = await api.get(`/tasks/${id}`)
  return data
}

// POST /tasks/
export const createTask = async (payload) => {
  const { data } = await api.post('/tasks/', payload)
  return data
}

// PUT /tasks/{id}
export const updateTask = async ({ id, ...payload }) => {
  const { data } = await api.put(`/tasks/${id}`, payload)
  return data
}

// DELETE /tasks/{id}
export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`)
  return data
}

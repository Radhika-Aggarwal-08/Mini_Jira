import api from './axios'

// POST /auth/  -> register a new user
export const registerUser = async (payload) => {
  const { data } = await api.post('/auth/', payload)
  return data
}

// POST /auth/token -> OAuth2 password flow, expects form-urlencoded body
export const loginUser = async ({ username, password }) => {
  const form = new URLSearchParams()
  form.append('username', username)
  form.append('password', password)

  const { data } = await api.post('/auth/token', form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return data
}

import api from './axios'

// GET /User/ -> current authenticated user profile
export const getCurrentUser = async () => {
  const { data } = await api.get('/User/')
  return data
}

// PUT /User/password/ -> change password
export const changePassword = async ({ password, new_password }) => {
  const { data } = await api.put('/User/password/', { password, new_password })
  return data
}

// PUT /User/phoneno/{phone_number} -> update phone number
export const updatePhoneNumber = async (phoneNumber) => {
  const { data } = await api.put(`/User/phoneno/${phoneNumber}`)
  return data
}

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../lib/api'

const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return null
  }
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const { data } = await api.post('/auth/login/', { email, password })
        localStorage.setItem('access_token', data.access)
        localStorage.setItem('refresh_token', data.refresh)
        const payload = parseJwt(data.access)
        set({
          user: {
            email: payload.email,
            role: payload.role,
            fullName: payload.full_name,
            id: payload.user_id,
          },
          isAuthenticated: true,
        })
        return payload.role
      },

      logout: () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        set({ user: null, isAuthenticated: false })
      },

      fetchProfile: async () => {
        const { data } = await api.get('/auth/profile/')
        set((state) => ({
          user: { ...state.user, ...data },
        }))
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)

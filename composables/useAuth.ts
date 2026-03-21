export const useAuth = () => {
  const user = useState<{ id: number; name: string; email: string } | null>('auth_user', () => null)
  const loading = ref(false)

  const fetchUser = async () => {
    try {
      const data = await $fetch<{ id: number; name: string; email: string } | null>('/api/auth/me')
      user.value = data
    } catch {
      user.value = null
    }
  }

  const login = async (email: string, password: string) => {
    loading.value = true
    try {
      const data = await $fetch<{ user: { id: number; name: string; email: string } }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      user.value = data.user
      return { ok: true }
    } catch (e: any) {
      return { ok: false, error: e?.data?.statusMessage || 'Erro ao fazer login' }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/admin/login')
  }

  const isLoggedIn = computed(() => !!user.value)

  return { user, loading, fetchUser, login, logout, isLoggedIn }
}

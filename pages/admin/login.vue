<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-logo">
        <img src="/icon.webp" alt="Canto Sacro" class="logo-icon">
        <h1>Canto Sacro</h1>
        <p>Área Administrativa</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input
            v-model="email"
            type="email"
            class="form-input"
            placeholder="seu@email.com"
            required
            autocomplete="email"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Senha</label>
          <input
            v-model="senha"
            type="password"
            class="form-input"
            placeholder="••••••••"
            required
            autocomplete="current-password"
          />
        </div>

        <div v-if="erro" class="erro-msg">{{ erro }}</div>

        <button type="submit" class="btn btn-primary login-btn" :disabled="loading">
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <NuxtLink to="/" class="btn btn-secondary back-home" aria-label="Voltar para a home"><Icon name="mdi:arrow-left" /> Voltar</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const { login, loading } = useAuth()
const email = ref('')
const senha = ref('')
const erro = ref('')

async function handleLogin() {
  erro.value = ''
  const result = await login(email.value, senha.value)
  if (result.ok) {
    await navigateTo('/admin')
  } else {
    erro.value = result.error || 'Erro ao fazer login'
  }
}

useHead({ title: 'Login' })
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.back-home {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.75rem;
  width: 100%;
  justify-content: center;
  padding: 0.7rem;
}

.login-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 2.5rem;
  width: 100%;
  max-width: 380px;
  box-shadow: var(--shadow-md);
}

.login-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
  text-align: center;
}
.logo-icon {
  width: 150px;
  height: 150px;
  object-fit: contain;
  display: block;
}
.login-logo h1 {
  font-family: var(--font-display);
  font-size: 1.5rem;
  margin: 0 0 0.25rem;
  color: var(--color-primary);
}
.login-logo p {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin: 0;
}

.login-form { display: flex; flex-direction: column; gap: 0; }

.login-btn {
  width: 100%;
  justify-content: center;
  padding: 0.7rem;
  margin-top: 0.5rem;
}

.erro-msg {
  background: #fdf0f0;
  color: var(--color-danger);
  padding: 0.6rem 0.875rem;
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  margin-bottom: 0.5rem;
}
</style>

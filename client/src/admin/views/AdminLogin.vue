<template>
  <div class="admin-login">
    <div class="login-container">
      <div class="login-header">
        <h2><i class="fas fa-lock"></i> Вход в админку</h2>
        <p>Введите ваши учетные данные для доступа к панели управления</p>
      </div>

      <form @submit.prevent="handleLogin" autocomplete="on">
        <div class="form-group">
          <label for="username"><i class="fas fa-user"></i> Логин</label>
          <div class="input-with-icon">
            <i class="fas fa-user"></i>
            <input type="text" id="username" v-model="username" :class="{ 'error': usernameError }"
              @input="clearError('username')" @blur="validateUsername" placeholder="Введите ваш логин"
              autocomplete="username" autofocus @keyup.enter="handleLogin" required>
          </div>
          <span class="error-text" v-if="usernameError">{{ usernameError }}</span>
        </div>

        <div class="form-group">
          <label for="password"><i class="fas fa-key"></i> Пароль</label>
          <div class="input-with-icon">
            <i class="fas fa-key"></i>
            <input :type="showPassword ? 'text' : 'password'" id="password" v-model="password"
              :class="{ 'error': passwordError }" @input="clearError('password')" @blur="validatePassword"
              placeholder="Введите ваш пароль" autocomplete="current-password" @keyup.enter="handleLogin" required>
            <button type="button" class="password-toggle" @click="showPassword = !showPassword">
              <i :class="showPassword ? 'far fa-eye-slash' : 'far fa-eye'"></i>
            </button>
          </div>
          <span class="error-text" v-if="passwordError">{{ passwordError }}</span>
        </div>

        <div class="remember-forgot">
          <div class="remember-me">
            <input type="checkbox" id="remember" v-model="rememberMe">
            <label for="remember">Запомнить меня</label>
          </div>
          <a href="#" class="forgot-password" @click.prevent="handleForgotPassword">Забыли пароль?</a>
        </div>

        <button type="submit" :disabled="loading || !isFormValid" class="btn-primary"
          :class="{ 'disabled': loading || !isFormValid }">
          <span v-if="loading"><i class="fas fa-spinner fa-spin"></i> Выполняется вход...</span>
          <span v-else><i class="fas fa-sign-in-alt"></i> Войти</span>
        </button>

        <div v-if="error" class="error-message">
          <i class="fas fa-exclamation-circle"></i> {{ error }}
        </div>

        <!-- Демо данные для разработки -->
        <div v-if="!isProduction" class="demo-credentials">
          <p><i class="fas fa-info-circle"></i> Демо доступ:</p>
          <p><strong>Логин:</strong> admin | <strong>Пароль:</strong> admin123</p>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth' // Исправлен путь

export default {
  name: 'AdminLogin',
  setup() {
    const username = ref('')
    const password = ref('')
    const loading = ref(false)
    const error = ref('')
    const usernameError = ref('')
    const passwordError = ref('')
    const showPassword = ref(false)
    const rememberMe = ref(false)
    const failedAttempts = ref(0)
    const router = useRouter()
    const authStore = useAuthStore()
    const isProduction = process.env.NODE_ENV === 'production'

    const errorMessages = {
      invalid_credentials: 'Неверный логин или пароль',
      account_locked: 'Аккаунт заблокирован. Обратитесь к администратору',
      network_error: 'Ошибка сети. Проверьте подключение к интернету',
      too_many_attempts: 'Слишком много попыток. Попробуйте позже',
      default: 'Произошла ошибка при авторизации'
    }

    // Проверка авторизации при загрузке компонента
    onMounted(async () => {
      // Если пользователь уже авторизован, перенаправляем на dashboard

      console.log(authStore.isAdmin)

      if (authStore.isAuthenticated) {
        // Дополнительная проверка прав
        if (authStore.isAdmin || authStore.hasAnyRole(['admin', 'moderator'])) {
          router.push('/admin/dashboard')
        } else {
          // Если нет прав админа, выходим
          await authStore.logout()
        }
        return
      }

      // Попробуем восстановить сессию
      try {
        const isAuthenticated = await authStore.checkAuth()
        if (isAuthenticated && (authStore.isAdmin || authStore.hasAnyRole(['admin']))) {
          router.push('/admin/dashboard')
        }
      } catch (err) {
        console.log('Требуется авторизация')
        router.push('/admin/login')
      }

      // Заполняем логин из localStorage если есть
      const savedUsername = localStorage.getItem('username')
      if (savedUsername) {
        username.value = savedUsername
        rememberMe.value = true
      }

      // Автозаполнение для разработки
      if (!isProduction) {
        username.value = 'admin'
        password.value = 'admin123'
      }
    })

    // Валидация формы
    const isFormValid = computed(() => {
      return username.value.trim() && 
             password.value.trim() && 
             !usernameError.value && 
             !passwordError.value
    })

    // Валидация логина
    const validateUsername = () => {
      if (!username.value.trim()) {
        usernameError.value = 'Логин обязателен для заполнения'
        return false
      }
      if (username.value.length < 3) {
        usernameError.value = 'Логин должен содержать минимум 3 символа'
        return false
      }
      usernameError.value = ''
      return true
    }

    // Валидация пароля
    const validatePassword = () => {
      if (!password.value.trim()) {
        passwordError.value = 'Пароль обязателен для заполнения'
        return false
      }
      if (password.value.length < 4) {
        passwordError.value = 'Пароль должен содержать минимум 4 символа'
        return false
      }
      passwordError.value = ''
      return true
    }

    // Очистка ошибок
    const clearError = (field) => {
      if (field === 'username') usernameError.value = ''
      if (field === 'password') passwordError.value = ''
      error.value = ''
    }

    // Обработка входа
    const handleLogin = async () => {
      // Задержка при множественных неудачных попытках
      if (failedAttempts.value >= 3) {
        const delay = Math.min(3000 * failedAttempts.value, 10000)
        await new Promise(resolve => setTimeout(resolve, delay))
      }

      // Валидация перед отправкой
      if (!validateUsername() || !validatePassword()) {
        return
      }

      loading.value = true
      error.value = ''

      try {
        const result = await authStore.login(
          username.value.trim(),
          password.value.trim()
        )

        if (result.success) {
          failedAttempts.value = 0
          
          // Сохраняем логин если выбрано "Запомнить меня"
          if (rememberMe.value) {
            localStorage.setItem('remembered_username', username.value)
          } else {
            localStorage.removeItem('remembered_username')
          }

          // Проверяем права пользователя
          if (authStore.isAdmin || authStore.hasAnyRole(['admin', 'moderator'])) {
            router.push('/admin/dashboard')
          } else {
            error.value = 'Недостаточно прав для доступа к админке'
            await authStore.logout()
          }
        } else {
          failedAttempts.value++
          handleLoginError(result.error)
        }
      } catch (err) {
        failedAttempts.value++
        error.value = 'Произошла ошибка при подключении к серверу'
        console.error('Login error:', err)
      } finally {
        loading.value = false
      }
    }

    // Обработка различных типов ошибок
    const handleLoginError = (errorCode) => {
      error.value = errorMessages[errorCode] || errorMessages.default

      if (errorCode === 'too_many_attempts') {
        loading.value = true
        setTimeout(() => {
          loading.value = false
          error.value = 'Теперь вы можете попробовать снова'
        }, 10000)
      }
    }

    // Обработка забытого пароля
    const handleForgotPassword = () => {
      alert('Функция восстановления пароля временно недоступна. Обратитесь к администратору.')
    }

    return {
      username,
      password,
      loading,
      error,
      usernameError,
      passwordError,
      showPassword,
      rememberMe,
      isFormValid,
      isProduction,
      handleLogin,
      validateUsername,
      validatePassword,
      clearError,
      handleForgotPassword
    }
  }
}
</script>

<style scoped>
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1rem;
}

.login-container {
  background: white;
  padding: 2.5rem;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 420px;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header h2 {
  color: #333;
  margin-bottom: 0.5rem;
  font-size: 1.8rem;
}

.login-header p {
  color: #666;
  font-size: 0.95rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-icon i:first-child {
  position: absolute;
  left: 12px;
  color: #666;
  z-index: 1;
}

.input-with-icon input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 40px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.input-with-icon input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-with-icon input.error {
  border-color: #ff4757;
}

.password-toggle {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 0;
}

.error-text {
  color: #ff4757;
  font-size: 0.85rem;
  margin-top: 0.3rem;
  display: block;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.remember-me input {
  margin: 0;
}

.forgot-password {
  color: #667eea;
  text-decoration: none;
  font-size: 0.9rem;
}

.forgot-password:hover {
  text-decoration: underline;
}

.btn-primary {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-primary:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.error-message {
  background: #ffe6e6;
  color: #ff4757;
  padding: 0.8rem;
  border-radius: 6px;
  margin-top: 1rem;
  text-align: center;
  font-size: 0.9rem;
}

.demo-credentials {
  text-align: center;
  margin-top: 1.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #666;
}

.demo-credentials i {
  color: #667eea;
}

@media (max-width: 480px) {
  .login-container {
    padding: 1.5rem;
    margin: 1rem;
  }

  .remember-forgot {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
}
</style>
<template>
    <div class="profile-component" v-if="isAuthenticated">
        <div class="profile-avatar" @click="toggleDropdown">
            {{ initials }}
        </div>
        <div class="profile-dropdown" :class="{ active: isDropdownOpen }" v-click-outside="closeDropdown">
            <div class="profile-info">
                <div class="profile-name">{{ userName }}</div>
                <div class="profile-email">{{ userEmail }}</div>
                <div class="profile-role">{{ userRole }}</div>
            </div>
            
            <!-- Основное меню -->
            <ul class="profile-menu" v-if="!isLogoutConfirm">
                <li><a href="/admin/profile"><i class="fas fa-user"></i> Мой профиль</a></li>
                <li><a href="/admin/profile/services"><i class="fas fa-briefcase"></i> Мои услуги</a></li>
                <li><a href="/admin/profile/portfolio"><i class="fas fa-images"></i> Портфолио</a></li>
                <li><a href="/admin/profile/appointments"><i class="fas fa-calendar"></i> Мои записи</a></li>
                <div class="profile-divider"></div>
                <li><a href="#" @click.prevent="showLogoutConfirm"><i class="fas fa-sign-out-alt"></i> Выйти</a></li>
            </ul>

            <!-- Меню подтверждения выхода -->
            <div class="logout-confirm" v-else>
                <div class="logout-question">Вы уверены, что хотите выйти?</div>
                <div class="logout-buttons">
                    <button class="logout-btn logout-btn-cancel" @click="cancelLogout">Отмена</button>
                    <button class="logout-btn logout-btn-confirm" @click="confirmLogout">Выйти</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useAuthStore } from '../stores/auth'
import { mapState, mapActions } from 'pinia'

export default {
    name: 'HeaderProfile',
    data() {
        return {
            isDropdownOpen: false,
            isLogoutConfirm: false,
            userEmail: 'user@example.com'
        };
    },
    computed: {
        ...mapState(useAuthStore, ['isAuthenticated', 'user', 'userName', 'userRole']),

        initials() {
            return this.userName ? this.userName.split(' ').map(name => name[0]).join('') : 'U';
        }
    },
    methods: {
        ...mapActions(useAuthStore, ['logout']),

        setupClickOutsideListener() {
            if (this.isDropdownOpen) {
                this.$nextTick(() => {
                    document.addEventListener('click', this.handleClickOutside);
                });
            } else {
                document.removeEventListener('click', this.handleClickOutside);
            }
        },
        handleClickOutside(event) {
            const dropdown = this.$el.querySelector('.profile-dropdown');
            const avatar = this.$el.querySelector('.profile-avatar');

            if (dropdown && !dropdown.contains(event.target) &&
                avatar && !avatar.contains(event.target)) {
                this.closeDropdown();
            }
        },

        toggleDropdown() {
            // Показываем dropdown только если пользователь авторизован
            if (this.isAuthenticated) {
                this.isDropdownOpen = !this.isDropdownOpen;
                // Сбрасываем состояние подтверждения выхода при открытии/закрытии
                if (this.isDropdownOpen) {
                    this.isLogoutConfirm = false;
                }
            }
        },
        closeDropdown() {
            this.isDropdownOpen = false;
            this.isLogoutConfirm = false;
        },
        showLogoutConfirm() {
            this.isLogoutConfirm = true;
        },
        cancelLogout() {
            this.isLogoutConfirm = false;
        },
        async confirmLogout() {
            try {
                // Вызываем метод logout из хранилища
                this.logout();

                // Закрываем dropdown после выхода
                this.closeDropdown();

                // Перенаправляем на страницу входа
                this.$router.push('/login');

                // Можно показать уведомление об успешном выходе
                console.log('Пользователь успешно вышел из системы');

            } catch (error) {
                console.error('Ошибка при выходе из системы:', error);
                // Можно показать сообщение об ошибке
            }
        }
    },
    directives: {
        'click-outside': {
            bind: function (el, binding, vnode) {
                el.clickOutsideEvent = function (event) {
                    if (!(el == event.target || el.contains(event.target))) {
                        vnode.context[binding.expression](event);
                    }
                };
                document.body.addEventListener('click', el.clickOutsideEvent);
            },
            unbind: function (el) {
                document.body.removeEventListener('click', el.clickOutsideEvent);
            }
        }
    },
    watch: {
        isDropdownOpen(newVal) {
            this.setupClickOutsideListener();
        }
    },
}
</script>

<style scoped>
.profile-component {
    position: relative;
    display: inline-block;
}

.profile-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background-color: #007bff;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-weight: bold;
    transition: background-color 0.2s;
}

.profile-avatar:hover {
    background-color: #0056b3;
}

.profile-dropdown {
    position: absolute;
    top: 50px;
    right: 0;
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 250px;
    display: none;
    z-index: 1000;
}

.profile-dropdown.active {
    display: block;
}

.profile-info {
    padding: 16px;
    border-bottom: 1px solid #eee;
}

.profile-name {
    font-weight: 600;
    color: #333;
    margin-bottom: 4px;
}

.profile-email {
    font-size: 14px;
    color: #666;
    margin-bottom: 4px;
}

.profile-role {
    font-size: 12px;
    color: #888;
    background-color: #f8f9fa;
    padding: 4px 8px;
    border-radius: 4px;
    display: inline-block;
}

.profile-menu {
    list-style: none;
    padding: 0;
    margin: 0;
}

.profile-menu li {
    border-bottom: 1px solid #f0f0f0;
}

.profile-menu li:last-child {
    border-bottom: none;
}

.profile-menu a {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    text-decoration: none;
    color: #333;
    transition: background-color 0.2s;
}

.profile-menu a:hover {
    background-color: #f8f9fa;
}

.profile-menu i {
    margin-right: 12px;
    width: 16px;
    color: #666;
}

.profile-divider {
    height: 1px;
    background-color: #eee;
    margin: 8px 0;
}

.logout-confirm {
    padding: 16px;
}

.logout-question {
    margin-bottom: 16px;
    color: #333;
    text-align: center;
    font-weight: 500;
}

.logout-buttons {
    display: flex;
    gap: 8px;
    justify-content: center;
}

.logout-btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: background-color 0.2s;
}

.logout-btn-cancel {
    background-color: #6c757d;
    color: white;
}

.logout-btn-cancel:hover {
    background-color: #5a6268;
}

.logout-btn-confirm {
    background-color: #dc3545;
    color: white;
}

.logout-btn-confirm:hover {
    background-color: #c82333;
}
</style>
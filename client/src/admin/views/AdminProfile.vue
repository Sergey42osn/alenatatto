<template>
    <div class="admin-profile">
        <h1>Профиль администратора</h1>
        <div class="profile-content">
            <div class="profile-info">
                <div class="info-item">
                    <label>Имя:</label>
                    <span>{{ user.name }}</span>
                </div>
                <div class="info-item">
                    <label>Email:</label>
                    <span>{{ user.email }}</span>
                </div>
                <div class="info-item">
                    <label>Роль:</label>
                    <span>{{ user.role }}</span>
                </div>
            </div>
            
            <div class="profile-actions">
                <button class="btn btn-primary">Редактировать профиль</button>
                <button class="btn btn-secondary">Сменить пароль</button>
            </div>
        </div>
    </div>
</template>

<script>
import { useAuthStore } from '../../stores/auth1'
import { mapState } from 'pinia'

export default {
    name: 'AdminProfile',
    computed: {
        ...mapState(useAuthStore, ['user'])
    },
    mounted() {
        console.log('AdminProfile component mounted')
    }
}
</script>

<style scoped>
.admin-profile {
    padding: 20px;
    max-width: 800px;
    margin: 0 auto;
}

.admin-profile h1 {
    color: #333;
    margin-bottom: 30px;
    text-align: center;
}

.profile-content {
    background: white;
    padding: 30px;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.profile-info {
    margin-bottom: 30px;
}

.info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid #eee;
}

.info-item:last-child {
    border-bottom: none;
}

.info-item label {
    font-weight: 600;
    color: #555;
}

.info-item span {
    color: #333;
}

.profile-actions {
    display: flex;
    gap: 15px;
    justify-content: center;
}

.btn {
    padding: 12px 24px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.3s ease;
}

.btn-primary {
    background-color: #007bff;
    color: white;
}

.btn-primary:hover {
    background-color: #0056b3;
}

.btn-secondary {
    background-color: #6c757d;
    color: white;
}

.btn-secondary:hover {
    background-color: #545b62;
}

@media (max-width: 768px) {
    .profile-content {
        padding: 20px;
    }
    
    .info-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 5px;
    }
    
    .profile-actions {
        flex-direction: column;
    }
}
</style>
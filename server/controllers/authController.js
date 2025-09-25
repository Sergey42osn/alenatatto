import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import { User, Token } from '../models/index.js';

// Проверяем наличие JWT_SECRET
if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is not set in environment variables');
  process.exit(1);
}

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

const saveToken = async (userId, token) => {
  if (!userId || !token) {
    throw new Error('UserId and token are required for saving token');
  }

  try {
    // Создаем дату истечения токена
    const expires_at = new Date();
    expires_at.setHours(expires_at.getHours() + 24);

    const tokenRecord = await Token.create({
      user_id: userId,
      token: token,
      expires_at: expires_at,
      is_revoked: false
    });

    return tokenRecord;
  } catch (error) {
    console.error('Error saving token:', error);
    throw error;
  }
};

const revokeUserTokens = async (userId) => {
  try {
    await Token.update(
      { is_revoked: true },
      {
        where: {
          user_id: userId,
          is_revoked: false
        }
      }
    );
  } catch (error) {
    console.error('Error revoking tokens:', error);
    throw error;
  }
};

// Улучшенная функция проверки пароля
const validatePassword = async (plainPassword, hashedPassword) => {
  try {
    if (!plainPassword || !hashedPassword) {
      return false;
    }

    const trimmedPassword = plainPassword.trim();
    return await bcrypt.compare(trimmedPassword, hashedPassword);
  } catch (error) {
    console.error('Password validation error:', error);
    return false;
  }
};

// Безопасный объект пользователя
const toSafeObject = (user) => {
  if (!user) return null;

  const safeUser = { ...user.toJSON ? user.toJSON() : user };
  delete safeUser.password;
  
  return safeUser;
};

// Мидлвара для проверки активного пользователя
export const requireActiveUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    next();
  } catch (error) {
    console.error('Active user check error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка проверки аккаунта'
    });
  }
};

// Мидлвара для проверки админских прав
export const requireAdmin = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId);

    if (!user || !user.is_admin) {
      return res.status(403).json({
        success: false,
        message: 'Недостаточно прав для выполнения операции'
      });
    }

    next();
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка проверки прав доступа'
    });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Валидация входных данных
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Пожалуйста, введите имя пользователя и пароль'
      });
    }

    // Ищем пользователя
    const user = await User.findOne({
      where: {
        username: username.trim()
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Неверные учетные данные'
      });
    }

    // Проверяем пароль
    const isValidPassword = await validatePassword(password, user.password);

    if (!isValidPassword) {
      console.warn(`Failed login attempt for user: ${user.username}`);
      return res.status(401).json({
        success: false,
        message: 'Неверные учетные данные'
      });
    }

    // Генерируем токен
    const token = generateToken(user.id);

    // Сохраняем токен в базе
    await saveToken(user.id, token);

    res.json({
      success: true,
      message: 'Вход выполнен успешно',
      user: toSafeObject(user),
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при входе в систему'
    });
  }
};

export const register = async (req, res) => {
  try {
    const { username, password, name, phone, role = 'user' } = req.body;

    // Валидация
    if (!username || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Имя пользователя, пароль и имя обязательны для заполнения'
      });
    }

    // Проверяем существующего пользователя
    const existingUser = await User.findOne({
      where: {
        username: username.trim()
      }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким username уже существует'
      });
    }

    // Хешируем пароль
    const hashedPassword = await bcrypt.hash(password.trim(), 12);

    // Определяем is_admin на основе роли
    const is_admin = role === 'admin';

    // Создаем пользователя
    const user = await User.create({
      username: username.trim(),
      password: hashedPassword,
      name: name.trim(),
      phone: phone || null,
      role: role,
      is_admin: is_admin
    });

    // Генерируем токен
    const token = generateToken(user.id);
    await saveToken(user.id, token);

    res.status(201).json({
      success: true,
      message: 'Пользователь успешно зарегистрирован',
      user: toSafeObject(user),
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при регистрации'
    });
  }
};

export const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Token not provided' 
      });
    }

    // Проверяем JWT токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ищем токен в базе данных
    const tokenRecord = await Token.findOne({
      where: {
        token: token,
        user_id: decoded.userId
      }
    });

    if (!tokenRecord) {
      return res.status(401).json({ 
        success: false,
        message: 'Token not found in database' 
      });
    }

    // Проверяем не отозван ли токен
    if (tokenRecord.is_revoked) {
      return res.status(401).json({ 
        success: false,
        message: 'Token revoked' 
      });
    }

    // Проверяем не истек ли токен
    if (new Date() > new Date(tokenRecord.expires_at)) {
      return res.status(401).json({ 
        success: false,
        message: 'Token expired' 
      });
    }

    // Получаем информацию о пользователе
    const user = await User.findByPk(decoded.userId);

    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      valid: true,
      user: toSafeObject(user)
    });

  } catch (error) {
    console.error('Token verification error:', error);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token' 
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token expired' 
      });
    }

    res.status(500).json({ 
      success: false,
      message: 'Server error during token verification' 
    });
  }
};

export const logout = async (req, res) => {
  try {
    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      await Token.update(
        { is_revoked: true },
        {
          where: {
            token,
            is_revoked: false
          }
        }
      );
    }

    res.json({
      success: true,
      message: 'Выход выполнен успешно'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при выходе из системы'
    });
  }
};

export const logoutAll = async (req, res) => {
  try {
    await revokeUserTokens(req.userId);
    res.json({
      success: true,
      message: 'Выход со всех устройств выполнен успешно'
    });
  } catch (error) {
    console.error('Logout all error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при выходе со всех устройств'
    });
  }
};

export const getActiveSessions = async (req, res) => {
  try {
    const sessions = await Token.findAll({
      where: {
        user_id: req.userId,
        is_revoked: false,
        expires_at: { [Op.gt]: new Date() }
      },
      attributes: ['id', 'token', 'created_at', 'expires_at'],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      sessions: sessions.map(session => ({
        id: session.id,
        created_at: session.created_at,
        expires_at: session.expires_at,
        isCurrent: req.headers.authorization?.includes(session.token)
      }))
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении сессий'
    });
  }
};

export const revokeSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await Token.findOne({
      where: {
        id: sessionId,
        user_id: req.userId
      }
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Сессия не найдена'
      });
    }

    await session.update({ is_revoked: true });
    res.json({
      success: true,
      message: 'Сессия отозвана успешно'
    });
  } catch (error) {
    console.error('Revoke session error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при отзыве сессии'
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    res.json({
      success: true,
      user: toSafeObject(user)
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении профиля'
    });
  }
};

// Дополнительные функции для работы с пользователями
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, chat_id } = req.body;
    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    await user.update({
      name: name || user.name,
      phone: phone || user.phone,
      chat_id: chat_id || user.chat_id
    });

    res.json({
      success: true,
      message: 'Профиль успешно обновлен',
      user: toSafeObject(user)
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при обновлении профиля'
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Текущий и новый пароль обязательны'
      });
    }

    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Проверяем текущий пароль
    const isValidPassword = await validatePassword(currentPassword, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Неверный текущий пароль'
      });
    }

    // Хешируем новый пароль
    const hashedPassword = await bcrypt.hash(newPassword.trim(), 12);

    await user.update({
      password: hashedPassword
    });

    // Отзываем все токены пользователя (безопасность)
    await revokeUserTokens(req.userId);

    res.json({
      success: true,
      message: 'Пароль успешно изменен'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при изменении пароля'
    });
  }
};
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
    // Создаем дату истечения токена (например, через 24 часа)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const tokenRecord = await Token.create({
      user_id: userId,       // обязательно
      token: token,          // обязательно
      expires_at: expiresAt, // обязательно
    });

    console.log(tokenRecord);

    return tokenRecord;
  } catch (error) {
    console.error('Error saving token:', error);
    throw error;
  }
};

const revokeUserTokens = async (userId) => {
  try {
    await Token.update(
      { isRevoked: true },
      {
        where: {
          userId,
          isRevoked: false
        }
      }
    );
  } catch (error) {
    console.error('Error revoking tokens:', error);
  }
};

// Улучшенная функция проверки пароля
const validatePassword = async (plainPassword, hashedPassword) => {
  try {
    if (!plainPassword || !hashedPassword) {
      return false;
    }

    // Убираем лишние пробелы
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
  delete safeUser.resetToken;
  delete safeUser.resetTokenExpires;

  return safeUser;
};

// Мидлвара для проверки активного пользователя
export const requireActiveUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId);

    if (!user || user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: 'Аккаунт не активен или удален'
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
        [Op.or]: [
          { username: username.trim() }
        ]
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'invalid_credentials'
      });
    }

    // Проверяем пароль
    const isValidPassword = await validatePassword(password, user.password);

    if (!isValidPassword) {
      // Логируем попытку неудачного входа (для безопасности)
      console.warn(`Failed login attempt for user: ${user.username}`);

      return res.status(401).json({
        success: false,
        message: 'Неверные учетные данные'
      });
    }

    // Обновляем последний вход
    await user.update({
      lastLogin: new Date(),
      loginAttempts: 0 // Сбрасываем счетчик попыток
    });

    // Генерируем токен
    const token = generateToken(user.id);

    // Сохраняем токен в базе
    const sToken = await saveToken(user.id, token, req);

    console.log(sToken);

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
    const { username, email, password, name, role = 'user' } = req.body;

    // Валидация
    if (!username || !email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Все поля обязательны для заполнения'
      });
    }

    // Проверяем email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Неверный формат email'
      });
    }

    // Проверяем существующего пользователя
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { username: username.trim() }
        ]
      }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким email или username уже существует'
      });
    }

    // Хешируем пароль
    const hashedPassword = await bcrypt.hash(password.trim(), 12);

    // Создаем пользователя
    const user = await User.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      name: name.trim(),
      role: role === 'admin' ? 'admin' : 'user', // Защита от неправильных ролей
      isActive: true
    });

    // Генерируем токен
    const token = generateToken(user.id);
    await saveToken(user.id, token, req);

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
      return res.status(401).json({ message: 'Token not provided' });
    }

    // Проверяем JWT токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ищем токен в базе данных с правильными именами полей
    const tokenRecord = await Token.findOne({
      where: {
        token: token,
        user_id: decoded.userId // используем user_id вместо userId
      }
    });

    if (!tokenRecord) {
      return res.status(401).json({ message: 'Token not found in database' });
    }

    // Проверяем не отозван ли токен
    if (tokenRecord.is_revoked) {
      return res.status(401).json({ message: 'Token revoked' });
    }

    // Проверяем не истек ли токен
    if (new Date() > new Date(tokenRecord.expires_at)) {
      return res.status(401).json({ message: 'Token expired' });
    }

    // Получаем информацию о пользователе
    const user = await User.findOne({
      where: { id: decoded.userId },
      attributes: ['id', 'name', 'is_admin']
    });

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    res.json({
      valid: true,
      user: {
        id: user.id,
        name: user.name,
        is_admin: is_admin
      }
    });

  } catch (error) {
    console.error('Token verification error:', error);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }

    if (error.name === 'SequelizeDatabaseError') {
      console.error('Database error details:', error.message);
      return res.status(500).json({ message: 'Database error' });
    }

    res.status(500).json({ message: 'Server error during token verification' });
  }
};

export const logout = async (req, res) => {
  try {
    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      await Token.update(
        { isRevoked: true },
        {
          where: {
            token,
            isRevoked: false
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

// Остальные функции остаются без значительных изменений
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
        userId: req.userId,
        isRevoked: false,
        expiresAt: { [Op.gt]: new Date() }
      },
      attributes: ['id', 'userAgent', 'ipAddress', 'createdAt', 'expiresAt'],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      sessions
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
        userId: req.userId
      }
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Сессия не найдена'
      });
    }

    await session.update({ isRevoked: true });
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
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] }
    });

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
// server/middleware/admin.js
export const admin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Требуется авторизация' 
      });
    }

    // Проверяем, является ли пользователь администратором
    // Предполагаем, что у пользователя есть поле is_admin или role
    if (!req.user.is_admin && req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Недостаточно прав. Требуются права администратора.' 
      });
    }

    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({ 
      error: 'Ошибка сервера при проверке прав' 
    });
  }
};

export default admin;
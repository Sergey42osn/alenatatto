// server/middleware/checkRole.js
export const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: `Недостаточно прав. Требуемая роль: ${allowedRoles.join(', ')}` 
      });
    }

    next();
  };
};

// Использование в роутах
router.get('/admin/dashboard', checkRole(['admin']), adminController);
router.get('/admin/management', checkRole(['admin', 'manager']), managementController);
router.get('/admin/profile', checkRole(['admin']), profileController);
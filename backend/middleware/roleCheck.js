export const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Only ${allowedRoles.join(', ')} can access this resource`,
      });
    }

    next();
  };
};

export const isStudent = (req, res, next) => {
  if (req.user?.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only students can access this resource',
    });
  }
  next();
};

export const isTeacher = (req, res, next) => {
  if (!['teacher', 'admin'].includes(req.user?.role)) {
    return res.status(403).json({
      success: false,
      message: 'Only teachers can access this resource',
    });
  }
  next();
};

export const isPrincipal = (req, res, next) => {
  if (req.user?.role !== 'principal') {
    return res.status(403).json({
      success: false,
      message: 'Only principals can access this resource',
    });
  }
  next();
};

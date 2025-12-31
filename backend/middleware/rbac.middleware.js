export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role;
    
    // Normalize role names (handle both capitalized and lowercase)
    const normalizedUserRole = userRole.toLowerCase();
    const normalizedAllowedRoles = allowedRoles.map(role => {
      const normalized = role.toLowerCase();
      // Handle role variations
      if (normalized === 'administrator') return 'admin';
      return normalized;
    });

    // Also check if user role is "Administrator" when checking for "admin"
    const userRoleNormalized = normalizedUserRole === 'administrator' ? 'admin' : normalizedUserRole;

    if (!normalizedAllowedRoles.includes(userRoleNormalized)) {
      return res.status(403).json({ 
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
      });
    }

    next();
  };
};

// Role constants
export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  PHARMACIST: 'pharmacist',
  PATIENT: 'patient',
  ADMINISTRATOR: 'Administrator',
  DOCTOR_SUPERVISOR: 'Doctor',
  PHARMACIST_AGENT: 'Pharmacist',
  PATIENT_CLIENT: 'Patient'
};

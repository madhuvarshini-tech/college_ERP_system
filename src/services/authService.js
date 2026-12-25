import { DEMO_USERS, INITIAL_DB } from '../data/mockData';

// Frontend-only mock authentication service for demonstration purposes.
// This is NOT production-secure authentication.

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function matchesIdentifier(user, normalizedInput) {
  if (
    user.username.toLowerCase() === normalizedInput ||
    user.email.toLowerCase() === normalizedInput
  ) {
    return true;
  }

  // Allow Student login via Admission Number or Roll Number (from STUDENTS entity)
  if (user.role === 'STUDENT' && user.linked_id) {
    const stu = INITIAL_DB.STUDENTS.find((s) => s.student_id === user.linked_id);
    if (
      stu &&
      (stu.admission_no.toLowerCase() === normalizedInput ||
        stu.roll_no.toLowerCase() === normalizedInput)
    ) {
      return true;
    }
  }

  // Allow Faculty login via Employee ID (from FACULTY entity)
  if (user.role === 'FACULTY' && user.linked_id) {
    const fac = INITIAL_DB.FACULTY.find((f) => f.faculty_id === user.linked_id);
    if (fac && fac.employee_no.toLowerCase() === normalizedInput) {
      return true;
    }
  }

  return false;
}

export async function loginRequest({ identifier, password, rememberMe = true, expectedRole = null }) {
  await delay(420);

  const normalized = String(identifier || '').trim().toLowerCase();
  const matched = DEMO_USERS.find((u) => matchesIdentifier(u, normalized));

  if (!matched || matched.password !== password) {
    const err = new Error('Invalid credentials. Please check your ID/email and password.');
    err.status = 401;
    throw err;
  }

  if (expectedRole && matched.role !== expectedRole) {
    const portalLabel =
      matched.role === 'ADMIN'
        ? 'Administrator Portal'
        : matched.role === 'FACULTY'
        ? 'Faculty & Staff Portal'
        : 'Student Portal';
    const err = new Error(`These credentials belong to the ${portalLabel}. Please use the matching portal.`);
    err.status = 403;
    throw err;
  }

  const { password: _omitted, ...safeUser } = matched;
  return {
    access: `demo-session-${matched.role.toLowerCase()}-${Date.now()}`,
    refresh: `demo-refresh-${matched.role.toLowerCase()}`,
    user: safeUser,
    rememberMe,
    mode: 'DEMO',
  };
}

export async function logoutRequest() {
  return true;
}

export async function requestPasswordReset(email) {
  await delay(350);
  return {
    detail: `Demo mode: A password reset link would be sent to ${email} when connected to an authentication server.`,
  };
}

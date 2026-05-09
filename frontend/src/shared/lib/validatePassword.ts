export function validatePassword(value: string) {
	if (!value) return 'Password is required';
	if (value.length < 8) return 'Password must be at least 8 characters';
	if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
	if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
	if (!/[0-9]/.test(value)) return 'Password must contain at least one number';
	if (!/[!@#$%^&*]/.test(value)) return 'Password must contain at least one special character (!@#$%^&*)';
	return null;
}
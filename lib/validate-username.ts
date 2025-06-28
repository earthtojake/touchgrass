/**
 * Validates a username with the following rules:
 * - Maximum length of 16 characters
 * - Only alphanumeric characters (a-z, A-Z, 0-9) are allowed
 * - Must not be empty after trimming
 */
export function validateUsername(username: string): {
  isValid: boolean;
  error?: string;
} {
  // Trim whitespace
  const trimmedUsername = username.trim().toLowerCase();

  // Check if empty after trimming
  if (!trimmedUsername) {
    return {
      isValid: false,
      error: "Username cannot be empty",
    };
  }

  if (trimmedUsername.length < 3) {
    return {
      isValid: false,
      error: "Username must be at least 3 characters",
    };
  }

  // Check length (max 16 characters)
  if (trimmedUsername.length > 16) {
    return {
      isValid: false,
      error: "Username must be 16 characters or less",
    };
  }

  // Check if only alphanumeric characters using regex
  const alphanumericRegex = /^[a-zA-Z0-9-]+$/;
  if (!alphanumericRegex.test(trimmedUsername)) {
    return {
      isValid: false,
      error: "Username can only contain letters, numbers, and dashes",
    };
  }

  return {
    isValid: true,
  };
}

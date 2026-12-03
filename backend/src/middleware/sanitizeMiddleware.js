/**
 * Input Sanitization & Validation Middleware
 * Defends against:
 * - Prototype Pollution attacks (__proto__, constructor, prototype)
 * - Deep recursive JSON nesting / memory bombs
 * - Cross-Site Scripting (XSS) script tags & event handler injections
 * - Null-byte injection (\0)
 * - Oversized strings and malformed payload parameters
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_NESTING_DEPTH = 6;
const MAX_STRING_LENGTH = 5000;

// Regular expression to strip active script injections and event handlers
const XSS_PATTERN = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>|javascript:|vbscript:|data:text\/html|on\w+\s*=/gi;

/**
 * Recursively sanitizes and validates an object, array, or primitive.
 * Throws an Error with a descriptive message if the input is malformed or hazardous.
 */
function sanitizeValue(value, depth = 0) {
  if (depth > MAX_NESTING_DEPTH) {
    throw new Error('Payload exceeded maximum allowable nesting depth.');
  }

  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'string') {
    // Check for null-byte poison
    if (value.includes('\0')) {
      throw new Error('Malformed input: Null byte detected.');
    }

    // Check maximum length
    if (value.length > MAX_STRING_LENGTH) {
      throw new Error(`Input field exceeds maximum allowed length of ${MAX_STRING_LENGTH} characters.`);
    }

    // Strip active script injections
    return value.replace(XSS_PATTERN, '');
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }

  if (typeof value === 'object') {
    const cleanObj = {};
    for (const [key, val] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(key)) {
        throw new Error(`Security Violation: Prototype pollution key "${key}" is prohibited.`);
      }

      // Check key length and dangerous characters
      if (key.length > 256 || key.includes('\0')) {
        throw new Error('Invalid or oversized object property key.');
      }

      cleanObj[key] = sanitizeValue(val, depth + 1);
    }
    return cleanObj;
  }

  return value;
}

/**
 * Express middleware to sanitize req.body, req.query, and req.params
 */
export function sanitizeInputs(req, res, next) {
  try {
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeValue(req.body);
    }

    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeValue(req.query);
    }

    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeValue(req.params);
    }

    next();
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: 'Malformed or Oversized Input',
      message: err.message
    });
  }
}

/**
 * Middleware to handle malformed JSON syntax errors or payload violations
 */
export function handleJsonSyntaxError(err, req, res, next) {
  if (err.status === 400 || (err instanceof SyntaxError && 'body' in err)) {
    return res.status(400).json({
      success: false,
      error: 'Malformed or Prohibited Input',
      message: err.message || 'The request body contains invalid or prohibited JSON syntax.'
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: 'Payload Too Large',
      message: 'The request payload exceeds the allowed size limit (50KB).'
    });
  }

  next(err);
}

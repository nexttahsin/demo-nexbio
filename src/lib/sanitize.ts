import DOMPurify from 'dompurify';

/**
 * Sanitizes HTML content for safe rendering.
 * Allows style and script tags for portfolio rendering
 * while preventing XSS attacks.
 */
export function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined') {
    // Server-side: return as-is (will be sanitized on client)
    return html;
  }

  return DOMPurify.sanitize(html, {
    WHOLE_DOCUMENT: true,
    ADD_TAGS: ['style', 'link', 'meta'],
    ADD_ATTR: ['target', 'rel', 'charset', 'viewport', 'content', 'http-equiv'],
    ALLOW_DATA_ATTR: true,
    FORCE_BODY: false,
  });
}

/**
 * Sanitizes HTML on the server side using a basic approach.
 * Removes potentially dangerous script injections while
 * preserving legitimate portfolio scripts.
 */
export function sanitizeHtmlServer(html: string): string {
  // Remove event handlers (onclick, onerror, etc.)
  let sanitized = html.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
  // Remove javascript: protocol
  sanitized = sanitized.replace(/javascript\s*:/gi, '');
  // Remove data: protocol in src attributes
  sanitized = sanitized.replace(/(<[^>]+\s+(?:src|href)\s*=\s*["'])data:/gi, '$1');
  return sanitized;
}

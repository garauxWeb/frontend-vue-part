/**
 * Utility functions for string manipulation
 */

/**
 * Returns the initials from a full name.
 *
 * @param name - Full name
 * @param maxLength - Maximum number of initials (default: 2)
 * @returns Uppercase initials
 *
 * @example
 * getInitials('John Doe') // 'JD'
 * getInitials('Alice')    // 'AL'
 * getInitials(undefined)  // '?'
 */
export function getInitials(name?: string, maxLength: number = 2): string {
  if (!name) return '?'

  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, maxLength)
}

/**
 * Wraps query matches in a <mark> HTML tag for highlighting.
 *
 * @param text - Text to process
 * @param query - Search query to highlight
 * @param className - CSS class for the mark tag
 * @returns HTML string with highlighted matches
 *
 * @example
 * highlightText('Hello world', 'world')
 * // 'Hello <mark class="...">world</mark>'
 */
export function highlightText(
  text: string,
  query?: string,
  className: string = 'bg-yellow-300 dark:bg-yellow-600 rounded px-0.5'
): string {
  if (!query) return text

  const regex = new RegExp(`(${escapeRegex(query)})`, 'gi')
  return text.replace(regex, `<mark class="${className}">$1</mark>`)
}

/**
 * Escapes special regex characters in a string.
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Truncates a string to the specified length, appending a suffix.
 *
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @param suffix - Suffix to append (default: '...')
 * @returns Truncated string
 *
 * @example
 * truncate('Hello world', 8) // 'Hello...'
 */
export function truncate(text: string, maxLength: number, suffix: string = '...'): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - suffix.length) + suffix
}

/**
 * Converts a string to kebab-case.
 *
 * @param str - String to convert
 * @returns kebab-case string
 *
 * @example
 * toKebabCase('helloWorld') // 'hello-world'
 */
export function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

/**
 * Capitalizes the first letter of a string.
 *
 * @param str - String to capitalize
 * @returns Capitalized string
 *
 * @example
 * capitalize('hello') // 'Hello'
 */
export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

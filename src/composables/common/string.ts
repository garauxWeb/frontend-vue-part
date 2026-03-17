
export function useStringFormat() {

  const truncateString = (text: string, maxLength: number): string => {
    if (!text) return ''
    if (text.length <= maxLength) return text

    return text.slice(0, maxLength - 3) + '...'
  }


  return {
    truncateString
  }
}

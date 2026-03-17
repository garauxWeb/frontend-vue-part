function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '-'

  const date = new Date(dateString)

  return date.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}


const scrollToTheVeryBottom = () => {
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: 'smooth'
  });
}

export {
  formatDate,
  scrollToTheVeryBottom
}

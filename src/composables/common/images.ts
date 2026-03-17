import type { User as ConversationUser } from '@/types/conversations'
import type { User as MeetingUser } from '@/types/meetings'

export function useImages() {
  const userImage = (user: ConversationUser | MeetingUser | null | undefined): string => {
    if (!user) return ''

    if ('image_url' in user && user.image_url) {
      if (user.image_url.startsWith('http')) {
        return user.image_url
      }
      return `${import.meta.env.VITE_BASE_URL_IMAGE}${user.image_url}`
    }

     if ('image' in user && user.image) {
      if (user.image.startsWith('http')) {
        return user.image
      }
      return `${import.meta.env.VITE_BASE_URL_IMAGE}${user.image}`
    }

    return ''
  }

  return { userImage }
}


// src/types/tasks/index.ts

import type { Comment } from '@/types/comments'

export interface Category {
  id: number
  key: string
  order: number
  created_at?: string
  updated_at?: string
}

export interface Task {
  id?: number
  user_id?: number
  category_id: number
  project?: string | null
  title: string
  description: string | null
  deadline: string | null
  status: 'not-started' | 'in-progress' | 'in-review' | 'completed' | 'cancelled'
  priority: 'high' | 'medium' | 'low'
  progress: number
  endDate?: string
  completed: boolean
  subtasks?: Subtask[]
  comments?: Comment[]
  attachments?: Attachment[]
  days_until_deadline: number
  deadline_status?: string
  category?: Category
  created_at?: string
  updated_at?: string
}

export interface TaskFormData {
  category_id: number
  project?: string | null
  title: string
  description: string
  deadline: string | null
  priority: 'low' | 'medium' | 'high'
}

export interface Subtask {
  id?: number
  task_id?: number
  title: string
  description: string | null
  completed: boolean
}

export interface Attachment {
  id?: number
  task_id?: number
  user_id?: number
  original_filename: string
  stored_filename: string
  mime_type: string
  size: number
  path: string
  created_at?: string
  updated_at?: string
}

// ==================== PROJECT TYPES ====================

/** Project with basic statistics */
export interface Project {
  category_id: number
  category_key: string
  project: string
  task_count: number
  completed_count: number
  pending_count: number
}

/** Detailed statistics for a single project */
export interface ProjectStats {
  total: number
  completed: number
  pending: number
  high_priority: number
}

/** Full project detail including its tasks and stats */
export interface ProjectDetail {
  category: Category
  project: string
  tasks: Task[]
  stats: ProjectStats
}

/** Projects grouped by category key */
export interface ProjectsByCategory {
  [categoryKey: string]: Project[]
}

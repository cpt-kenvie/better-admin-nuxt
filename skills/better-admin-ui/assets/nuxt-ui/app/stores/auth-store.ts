import { defineStore } from 'pinia'
import type { AuthUser } from '@/lib/api-types'

/** 本地 UI 演示身份，只展示界面。实际项目使用现有身份、菜单和服务端权限体系。 */
export const useAuthStore = defineStore('sample-profile', () => {
  const user: AuthUser = {
    id: 'crm-preview',
    username: 'linxiao',
    displayName: '林晓',
    email: 'linxiao@example.com',
    avatar: null,
    phone: null,
    tags: [],
    website: null,
    githubUsername: null,
    xUsername: null,
    roles: [],
    permissions: '0'
  }
  const isAuthenticated = shallowRef(true)
  function logout() {
    isAuthenticated.value = false
  }
  function enter() {
    isAuthenticated.value = true
  }
  return { user, isAuthenticated, logout, enter }
})

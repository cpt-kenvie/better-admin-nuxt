import { computed } from 'vue'

/** 只影响本地演示的两个筛选按钮。真实项目从当前菜单权限计算。 */
export function useMenuPermissions() {
  return { canSearch: computed(() => true), canReset: computed(() => true) }
}

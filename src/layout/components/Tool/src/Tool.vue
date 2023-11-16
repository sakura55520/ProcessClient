<script lang="ts" setup>
import { useLocaleStore } from '@/store/modules/locale'
import { useLocale } from '@/hooks/web/useLocale'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'

defineOptions({ name: 'LocaleDropdown' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('locale-dropdown')

defineProps({
  color: propTypes.string.def('')
})

const localeStore = useLocaleStore()

const langMap = computed(() => localeStore.getLocaleMap)

const currentLang = computed(() => localeStore.getCurrentLocale)

const setLang = (lang: LocaleType) => {
  if (lang === unref(currentLang).lang) return
  // 需要重新加载页面让整个语言多初始化
  window.location.reload()
  localeStore.setCurrentLocale({
    lang
  })
  const { changeLocale } = useLocale()
  changeLocale(lang)
}
</script>

<template>
  <!-- <ElDropdown :class="prefixCls" trigger="click" @command="setLang">
    <Icon
      :class="$attrs.class"
      :color="color"
      :size="18"
      class="cursor-pointer !p-0"
      icon="ion:language-sharp"
    />
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem v-for="item in langMap" :key="item.lang" :command="item.lang">
          {{ item.name }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown> -->
  <ElTooltip class="box-item" effect="dark" placement="top-start">
    <template #content>
      <div class="tool-container">
        <div class="tool-item">
          <div class="tool-title">
            <el-icon><Setting /></el-icon>
            系统配置
          </div>
          <div>
            <div class="tool-value">过程管理建模</div>
            <div class="tool-value">工厂建模</div>
            <div class="tool-value">设备建模</div>
            <div class="tool-value">备件建模</div>
            <div class="tool-value">仓库建模</div>
          </div>
        </div>
        <div class="tool-item">
          <div class="tool-title">
            <el-icon><User /></el-icon>
            用户&角色
          </div>
          <div>
            <div class="tool-value">用户管理</div>
            <div class="tool-value">角色管理</div>
          </div>
        </div>
      </div>
    </template>
    <el-icon><Setting /></el-icon>
  </ElTooltip>
</template>

<style lang="scss" scoped>
.tool-container {
  display: flex;
  gap: 20px;
  padding: 10px;
  .tool-item {
    width: 150px;
    .tool-title {
      font-size: 18px;
    }
    .tool-value {
      font-size: 14px;
      margin-left: 20px;
      margin-top: 5px;
      cursor: pointer;
    }
    .tool-value:hover {
      color: rgb(245, 154, 35);
    }
  }
}
</style>

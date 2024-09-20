<script lang="ts" setup>
import { useLocaleStore } from '@/store/modules/locale'
import { useLocale } from '@/hooks/web/useLocale'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import { isEmpty } from 'lodash-es'
const { wsCache } = useCache()

defineProps({
  color: propTypes.string.def('')
})

const localeStore = useLocaleStore()
const router = useRouter()

const langMap = computed(() => localeStore.getLocaleMap)

const currentLang = computed(() => localeStore.getCurrentLocale)

const push = (key: string) => {
  router.push(key)
}

const checkMenu = (name) => {
  return menus.value.includes(name)
}

const menus = ref<any[]>([])

const handleTree = (treeData, list) => {
  treeData.forEach((item) => {
    if (item.name) list.push(item.name)
    if (!isEmpty(item.children)) {
      handleTree(item.children, list)
    }
  })
}

onMounted(async () => {
  let menuTree = wsCache.get(CACHE_KEY.ROLE_ROUTERS)
  let list = []
  handleTree(menuTree, list)
  menus.value = list
})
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
          <div>
            <div class="tool-title">
              <el-icon><Setting /></el-icon>
              系统配置
            </div>
            <div>
              <div v-if="checkMenu('工厂建模')" class="tool-value" @click="push('/model/factory')"
                >工厂建模</div
              >
              <div v-if="checkMenu('设备建模')" class="tool-value" @click="push('/model/device')"
                >设备建模</div
              >
              <div
                v-if="checkMenu('备件管理')"
                class="tool-value"
                @click="push('/model/spare-part')"
                >备件建模</div
              >
              <div v-if="checkMenu('仓库管理')" class="tool-value" @click="push('/model/warehouse')"
                >仓库建模</div
              >
              <div v-if="checkMenu('部门管理')" class="tool-value" @click="push('/system/dept')"
                >部门管理</div
              >
              <div v-if="checkMenu('岗位管理')" class="tool-value" @click="push('/system/post')"
                >岗位管理</div
              >
              <div
                v-if="checkMenu('过程管理建模')"
                class="tool-value"
                @click="push('/model/process')"
                >过程建模</div
              >
              <div v-if="checkMenu('定时任务')" class="tool-value" @click="push('/system/job')"
                >定时任务</div
              >
              <div v-if="checkMenu('菜单管理')" class="tool-value" @click="push('/system/menu')"
                >菜单配置</div
              >
              <div v-if="checkMenu('字典管理')" class="tool-value" @click="push('/system/dict')"
                >字典管理</div
              >
            </div>
          </div>
        </div>
        <div class="tool-item">
          <div>
            <div class="tool-title">
              <el-icon><User /></el-icon>
              用户&角色
            </div>
            <div>
              <div v-if="checkMenu('用户管理')" class="tool-value" @click="push('/system/user')"
                >用户管理</div
              >
              <div v-if="checkMenu('角色管理')" class="tool-value" @click="push('/system/role')"
                >角色管理</div
              >
            </div>
          </div>
          <div>
            <div class="tool-title">
              <el-icon><Document /></el-icon>
              资料库
            </div>
            <div>
              <div v-if="checkMenu('知识库')" class="tool-value" @click="push('/system/repository')"
                >维保知识库</div
              >
            </div>
          </div>
          <div>
            <div class="tool-title">
              <el-icon><Open /></el-icon>
              展示配置
            </div>
            <div>
              <div
                v-if="checkMenu('工单记录配置')"
                class="tool-value"
                @click="push('/system/work-order-config')"
                >工单记录配置</div
              >
            </div>
          </div>
          <!-- <div>
            <div class="tool-title">
              <el-icon><Star /></el-icon>
              个性化配置
            </div>
            <div>
              <div
                v-if="checkMenu('设备卡片信息')"
                class="tool-value"
                @click="push('/system/device-card-config')"
                >设备卡片信息</div
              >
            </div>
          </div> -->
        </div>
      </div>
    </template>
    <div :class="$attrs.class">
      <el-icon :size="18"><Setting /></el-icon>
    </div>
  </ElTooltip>
</template>

<style lang="scss" scoped>
.tool-container {
  display: flex;
  gap: 20px;
  padding: 10px;
  .tool-item {
    width: 150px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    .tool-title {
      font-size: 18px;
    }
    .tool-value {
      font-size: 14px;
      margin-left: 25px;
      margin-top: 5px;
      cursor: pointer;
    }
    .tool-value:hover {
      color: rgb(245, 154, 35);
    }
  }
}
</style>

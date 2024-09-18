<template>
  <el-select
    :model-value="value"
    placeholder="请选择"
    filterable
    allow-create
    default-first-option
    @change="handleChange"
  >
    <span class="tip">填写后按下回车键即可添加</span>
    <el-option v-for="dict in dictList" :key="dict.value" :label="dict.label" :value="dict.value" />
  </el-select>
</template>

<script lang="ts" setup>
import { getIntDictOptions } from '@/utils/dict'
import * as DictApi from '@/api/system/dict/dict.data'
import { useDictStoreWithOut } from '@/store/modules/dict'

const dictStore = useDictStoreWithOut()

const props = defineProps({
  value: Object,
  type: {
    type: String,
    required: true
  }
})
const emits = defineEmits(['update:value'])

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dictList = ref<any[]>([])

const getDictOptions = () => {
  dictList.value = getIntDictOptions(props.type)
}

const handleChange = async (val) => {
  emits('update:value', val)
  if (dictList.value.every((item) => item.value !== val)) {
    const data = {
      label: val,
      value: val,
      sort: 999,
      dictType: props.type,
      status: 0
    }
    await DictApi.createDictData(data)
    await dictStore.resetDict()
    getDictOptions()
  }
}

onMounted(() => {
  getDictOptions()
})
</script>
<style lang="scss" scoped>
.tip {
  padding-left: 20px;
  font-size: 14px;
  line-height: 34px;
  color: #409eff;
}
</style>
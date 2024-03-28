<template>
  <iframe :src="url" class="iframe"></iframe>
</template>

<script lang="ts" setup>
import { useRoute } from 'vue-router'
const route = useRoute()
const pathList = route.path.split('/')
const url = 'http://10.10.16.83:8010/shareDashboard/' + pathList[pathList.length - 1] + '?type=NONE'
</script>

<style lang="scss" scoped>
.iframe {
  width: 100%;
  height: calc(100vh - 180px);
  border: none;
}
</style>

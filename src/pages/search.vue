<script lang="ts" setup>
setSiteTitle('搜索')
const route = useRoute()
const router = useRouter()
const tabs = [
  { label: '视频', value: 'video' },
  { label: '播放列表', value: 'playlist' },
]
const sharedOrders = [
  { value: 'last_modified', name: '最新修改' },
  { value: 'latest', name: '最新收录' },
  { value: 'oldest', name: '最早收录' },
]
const videoOrders = [
  ...sharedOrders,
  { value: 'video_latest', name: '源站最新发布' },
  { value: 'video_oldest', name: '源站最早发布' },
]
const sites = [
  { value: '0', name: '全部站点', constraint: '' },
  { value: '1', name: '国内网站', constraint: ' ANY(site:bili site:acfun site:zcool)' },
  { value: '2', name: '国外网站', constraint: ' ANY(site:nico site:ytb site:twitter site:ipfs)' },
]

const keyword = computed(() => pickFirstQuery(route.query.q) ?? '')
const currentTab = computed(() => route.query.c === 'playlist' ? 'playlist' : 'video')
const orders = computed(() => currentTab.value === 'video' ? videoOrders : sharedOrders)
const order = computed(() => orders.value.find(item => item.value === route.query.o) ?? orders.value[0])
const site = computed(() => sites.find(item => item.value === route.query.s) ?? sites[0])
const params = computed(() => ({
  page: Math.max(1, Math.floor(Number(route.query.page) || 1)),
  limit: Math.max(1, Math.floor(Number(route.query.limit) || 20)),
  order: order.value.value,
  query: keyword.value + (currentTab.value === 'video' ? site.value.constraint : ''),
}))

// Reset the page only for an explicit filter change, never when restoring history.
function changeFilter(key: 'c' | 's' | 'o', value: string) {
  router.push({ query: { ...route.query, [key]: value, page: undefined } })
}

function changePage(page: number) {
  router.push({ query: { ...route.query, page } })
  backTop()
}
</script>

<template>
  <div class="mx-auto max-w-7xl p-t-10 dark:text-gray-400">
    <h1 v-if="keyword" class="mb-4 mt-0 break-words text-xl">
      “{{ keyword }}” 的搜索结果
    </h1>
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="tab in tabs" :key="tab.value" type="button"
        :aria-pressed="currentTab === tab.value"
        :class="currentTab === tab.value ? 'bg-purple-400:70 dark:bg-purple-700:60 text-purple-8 dark:text-purple' : 'bg-transparent'"
        class="cursor-pointer rounded-lg border-none px-2 py-1 text-base text-inherit transition"
        @click="currentTab !== tab.value && changeFilter('c', tab.value)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="m-y-4 flex flex-wrap gap-4">
      <Select :selected-op="order" :ops="orders" @update:selected-op="changeFilter('o', $event.value)" />
      <Select v-if="currentTab === 'video'" :selected-op="site" :ops="sites" @update:selected-op="changeFilter('s', $event.value)" />
    </div>
    <VideoList v-if="currentTab === 'video'" v-bind="params" @page="changePage" />
    <PlaylistList v-else v-bind="params" @page="changePage" />
  </div>
</template>

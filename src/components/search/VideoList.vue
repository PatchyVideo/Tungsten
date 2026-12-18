<script setup lang="ts">
const props = defineProps<{
  query: string
  page: number
  limit: number
  order: string
}>()
defineEmits<{ page: [value: number] }>()

const { result, loading, error, refetch } = useQuery<Query>(gql`
  query ($offset: Int!, $limit: Int!, $query: String!, $qtype: String, $order: String!) {
    listVideo(para: {
      offset: $offset
      limit: $limit
      query: $query
      qtype: $qtype
      order: $order
    }) {
      count
      pageCount
      videos {
        id
        item {
          title
          coverImage
          partName
          url
        }
        clearence
        meta {
          createdAt
        }
      }
    }
  }
`, () => ({
  offset: (props.page - 1) * props.limit,
  limit: props.limit,
  query: props.query,
  order: props.order,
  qtype: 'tag',
}), {
  fetchPolicy: 'network-only',
  notifyOnNetworkStatusChange: true,
})

const count = computed(() => result.value?.listVideo.count ?? 0)
// ================ loading event ================
watch(loading, () => {
  if (loading.value) {
    if (!NProgress.isStarted())
      NProgress.start()
  }
  else {
    if (NProgress.isStarted())
      NProgress.done()
  }
})
onUnmounted(() => {
  if (loading.value)
    NProgress.done()
})
</script>

<template>
  <div aria-live="polite">
    <div v-if="loading">
      少女祈祷中...
    </div>
    <div v-else-if="error">
      搜索失败，请检查关键词或稍后重试。
      <button type="button" @click="refetch()">
        重试
      </button>
    </div>
    <div v-else-if="!count">
      没有找到匹配的视频，请更换关键词或调整筛选条件。
    </div>
    <template v-else>
      <div class="text-sm text-gray-500">
        共 {{ count }} 个视频
      </div>
      <div class="flex flex-wrap justify-center -mx-2 md:justify-start">
        <VideoCard
          v-for="video in result?.listVideo.videos"
          :key="video.id"
          :min-width="0"
          :video="video"
          class="m-2 w-[calc(50%-1rem)] md:w-[calc(20%-1rem)]"
        />
      </div>
      <Pagination
        v-if="count > limit"
        :current-page="page"
        :total="Math.ceil(count / limit)"
        @update-current-page="$emit('page', $event)"
      />
    </template>
  </div>
</template>

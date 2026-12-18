<script lang="ts" setup>
setSiteTitle('视频列表')
// ================ router ================
const route = useRoute()
const router = useRouter()

// ================ reactive parameters ================
interface QueryParams {
  order: 'latest' | 'oldest' | 'video_latest' | 'video_oldest' | 'last_modified'
  qtype: 'tag' | 'text'
  q: string
}
const limit = computed(() => Number(route.query.limit) || 20)
const page = computed(() => Number(route.query.page) || 1)
const filters = ref<QueryParams>()

// ================ video request ================
const { loading, result } = useQuery<Query>(gql`
  query ($offset: Int!, $limit: Int!, $query: String!, $qtype: String, $order: String!, $hidePlaceholder: Boolean!) {
    listVideo(para: {
      offset: $offset
      limit: $limit
      query: $query
      qtype: $qtype
      order: $order
      hidePlaceholder: $hidePlaceholder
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
  offset: (page.value - 1) * limit.value,
  limit: limit.value,
  query: filters.value?.q ?? '',
  qtype: filters.value?.qtype ?? 'tag',
  order: filters.value?.order ?? 'latest',
  hidePlaceholder: true,
}), () => ({
  enabled: !!filters.value,
  fetchPolicy: 'network-only',
  notifyOnNetworkStatusChange: true,
}))

function updatePage(pageNum: number) {
  router.push({ query: { ...route.query, page: pageNum } })
  backTop()
}

/** videolist */
const videos = computed<null[] | globalThis.schema.Video[]>(() => result.value?.listVideo.videos ?? Array.from<null>({ length: limit.value }).fill(null))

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
</script>

<template>
  <div class="mx-auto max-w-7xl dark:text-gray-400">
    <AdvancedSearch @q-change="filters = $event">
      <h1 class="m-0">
        视频列表
      </h1>
    </AdvancedSearch>
    <div class="text-sm text-gray-500">
      共 {{ result?.listVideo.count }} 个视频
    </div>
    <div class="flex flex-wrap justify-center -mx-2 md:justify-start">
      <VideoCard
        v-for="(video, index) in videos"
        :key="video ? video.id : index"
        :min-width="0"
        :video="video"
        class="m-2 w-[calc(50%-1rem)] md:w-[calc(20%-1rem)]"
      />
    </div>

    <Pagination
      :current-page="page"
      :total="Math.ceil((result?.listVideo.count || 0) / limit)"
      @update-current-page="updatePage"
    />
  </div>
</template>

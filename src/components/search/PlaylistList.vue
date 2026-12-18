<script setup lang="ts">
const props = defineProps<{
  query: string
  page: number
  limit: number
  order: string
}>()
defineEmits<{ page: [value: number] }>()

const { result, loading, error, refetch } = useQuery<Query>(gql`
  query ($offset: Int!, $limit: Int!, $query: String!, $order: String!) {
    listPlaylist(
      para: { offset: $offset, limit: $limit, query: $query, order: $order }
    ) {
      count
      playlists {
        id
        item {
          title
          cover
          private
          count
        }
        meta {
          createdBy {
            id
            username
            image
            gravatar
          }
        }
        videos(offset: 0, limit: 6) {
          id
          meta {
            createdAt
          }
          item {
            coverImage
            title
            site
            url
          }
        }
      }
    }
  }
`, () => ({
  offset: (props.page - 1) * props.limit,
  limit: props.limit,
  query: props.query,
  order: props.order,
}), {
  fetchPolicy: 'network-only',
  notifyOnNetworkStatusChange: true,
})

const count = computed(() => result.value?.listPlaylist.count ?? 0)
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
      没有找到匹配的播放列表，请更换关键词或调整筛选条件。
    </div>
    <template v-else>
      <div class="text-sm text-gray-500">
        共 {{ count }} 个播放列表
      </div>
      <PlaylistGrid
        v-for="playlist in result?.listPlaylist.playlists"
        :key="playlist.id"
        :playlist-data="playlist"
      />
      <Pagination
        v-if="count > limit"
        :current-page="page"
        :total="Math.ceil(count / limit)"
        @update-current-page="$emit('page', $event)"
      />
    </template>
  </div>
</template>

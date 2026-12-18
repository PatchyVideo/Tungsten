<script setup lang="ts">
import type { AutocompleteResponse } from '@/apis/type/autocomplete'
import { searchKeyAction, searchToken } from '@/utils/searchInput'

const router = useRouter()
const route = useRoute()
const input = ref<HTMLInputElement>()
const menu = ref<HTMLElement>()
const menuId = useId()
const searchContent = ref('')
const open = ref(false)
const composing = ref(false)
const caret = ref(0)
const selected = ref(-1)
const suggestions = ref<AutocompleteResponse>([])
const pending = ref(false)
const failed = ref(false)

const { result, loading: loadingPopular } = useQuery<Query>(gql`
  query {
    getPopularTags(para: {}) {
      popularTags {
        popluarity
        tag {
          id
          languages { lang value }
        }
      }
    }
  }
`)

const popularTags = computed(() => {
  const tags = result.value?.getPopularTags?.popularTags ?? []
  return tags.slice().sort((a, b) => b.popluarity - a.popluarity).map(({ tag, popluarity }) => {
    const name = (code: string) => tag.languages.find(l => l.lang === code)?.value
    return {
      id: tag.id,
      value: name('CHS') || name('ENG') || name('JPN') || tag.languages[0]?.value || '未知标签',
      description: '',
      popularity: popluarity,
    }
  })
})

const token = computed(() => searchToken(searchContent.value, caret.value))
const showPopular = computed(() => token.value.start === token.value.end)
const visible = computed(() => open.value && !composing.value && (showPopular.value || !!token.value.prefix))
const loading = computed(() => showPopular.value ? loadingPopular.value : pending.value)
const options = computed(() => {
  if (!visible.value || loading.value)
    return []
  if (showPopular.value)
    return popularTags.value
  return suggestions.value.map(tag => ({
    id: tag.id,
    value: tag.keyword,
    description: tag.langs?.slice().sort((a, b) => b.l - a.l)[0]?.w,
    popularity: tag.cnt,
  }))
})

// Closing the menu also cancels the debounce and any in-flight request.
watch(() => visible.value ? token.value.prefix : '', (prefix, _, onCleanup) => {
  selected.value = -1
  suggestions.value = []
  failed.value = false
  pending.value = !!prefix
  if (!prefix)
    return

  const controller = new AbortController()
  const timer = setTimeout(async () => {
    try {
      const matches = await searchAutocomplete(prefix, controller.signal)
      if (!controller.signal.aborted)
        suggestions.value = matches
    }
    catch {
      if (!controller.signal.aborted)
        failed.value = true
    }
    finally {
      if (!controller.signal.aborted)
        pending.value = false
    }
  }, 200)
  onCleanup(() => {
    clearTimeout(timer)
    controller.abort()
  })
})

function closeMenu() {
  open.value = false
  selected.value = -1
}

watch(() => route.fullPath, () => {
  closeMenu()
  searchContent.value = route.name === '/search' ? pickFirstQuery(route.query.q) ?? '' : ''
}, { immediate: true })

function updateCaret(event?: Event) {
  caret.value = input.value?.selectionStart ?? 0
  selected.value = -1
  // Only a newly inserted space should open popular tags in a non-empty query.
  const insertedSpace = event instanceof InputEvent && (event.data === ' ' || event.data === '\u3000')
  open.value = !searchContent.value || !!token.value.prefix || insertedSpace
}

function clearInput() {
  searchContent.value = ''
  input.value?.focus()
  updateCaret()
}

function complete(value: string) {
  const el = input.value
  if (!el)
    return
  const { start, end } = token.value
  el.setRangeText(value, start, end, 'end')
  searchContent.value = el.value
  caret.value = el.selectionStart ?? 0
  closeMenu()
}

function submit() {
  const q = searchContent.value.trim()
  if (!q || composing.value)
    return
  closeMenu()
  input.value?.blur()
  searchContent.value = q
  const filters = route.name === '/search' ? route.query : {}
  router.push({ path: '/search', query: { ...filters, q, page: undefined } })
}

function onKeydown(event: KeyboardEvent) {
  // Some IMEs send the final Enter after compositionend with keyCode 229.
  if (event.isComposing || composing.value || event.keyCode === 229)
    return
  const action = searchKeyAction(event.key, selected.value, options.value.length)
  if (!action)
    return
  event.preventDefault()
  switch (action.type) {
    case 'close':
      closeMenu()
      break
    case 'submit':
      submit()
      break
    case 'complete':
      complete(options.value[action.index].value)
      break
    case 'highlight':
      selected.value = action.index
      nextTick(() => menu.value?.children[action.index]?.scrollIntoView({ block: 'nearest' }))
      break
  }
}
</script>

<template>
  <div class="h-9 w-full flex items-center justify-start rounded-lg bg-surfaceContainerLowest ring ring-1 ring-outlineVariant dark:bg-dark-surfaceContainerHighest dark:ring-dark-outlineVariant dark:focus-within:ring-dark-primary">
    <input
      ref="input"
      v-model="searchContent"
      class="h-full min-w-0 flex-1 border-transparent rounded-lg px-2 outline-none dark:bg-dark-surfaceContainerHighest dark:text-dark-onSurface"
      type="text" placeholder="搜索你想看的内容" autocomplete="off" enterkeyhint="search"
      role="combobox" aria-label="搜索" aria-autocomplete="list"
      :aria-expanded="visible" :aria-controls="menuId"
      :aria-activedescendant="selected >= 0 ? `${menuId}-${selected}` : undefined"
      @input="updateCaret"
      @compositionstart="composing = true"
      @compositionend="composing = false; updateCaret()"
      @focus="updateCaret"
      @blur="closeMenu"
      @click="updateCaret"
      @keydown="onKeydown"
      @keyup.left.right.home.end="updateCaret"
    >
    <button
      v-show="searchContent"
      type="button" aria-label="清空搜索"
      class="i-mdi:close-circle-outline mr-2 inline-block flex-shrink-0 cursor-pointer text-onSurfaceVariant"
      @mousedown.prevent
      @click="clearInput"
    />
    <button
      type="button"
      class="h-full cursor-pointer whitespace-nowrap border-transparent rounded-r-lg bg-primaryContainer px-3 text-onPrimaryContainer dark:bg-dark-primaryContainer dark:text-dark-onPrimaryContainer"
      @click="submit"
    >
      搜索
    </button>

    <Transition name="fade">
      <div
        v-show="visible" :id="menuId" ref="menu" role="listbox" aria-label="搜索建议"
        class="absolute left-0 top-11 z-10 max-h-60vh w-full overflow-y-auto rounded-lg bg-surfaceContainerLowest p-2 ring ring-1 ring-outlineVariant dark:bg-dark-surfaceContainerHighest dark:ring-dark-outlineVariant"
        @mousedown.prevent
      >
        <div v-if="loading" class="text-onSurfaceVariant dark:text-dark-onSurfaceVariant">
          少女祈祷中...
        </div>
        <div v-else-if="failed" class="text-onSurfaceVariant dark:text-dark-onSurfaceVariant">
          标签建议暂时不可用，按回车直接搜索
        </div>
        <div v-else-if="!options.length" class="text-onSurfaceVariant dark:text-dark-onSurfaceVariant">
          {{ showPopular ? '暂无热门标签' : '无匹配标签，按回车直接搜索' }}
        </div>
        <div
          v-for="(tag, index) in options"
          :id="`${menuId}-${index}`" :key="tag.id" role="option" :aria-selected="selected === index"
          class="flex cursor-pointer justify-between gap-2 rounded p-1 hover:bg-surfaceContainer dark:hover:bg-dark-surfaceContainerHigh"
          :class="{ 'bg-primaryContainer dark:bg-dark-surfaceContainerHigh': selected === index }"
          @click="complete(tag.value)"
        >
          <div class="min-w-0 break-words">
            <div>{{ tag.value }}</div>
            <div v-if="tag.description && tag.description !== tag.value" class="text-onSurfaceVariant dark:text-dark-onSurfaceVariant">
              {{ tag.description }}
            </div>
          </div>
          <div class="shrink-0 text-onSurfaceVariant dark:text-dark-onSurfaceVariant">
            热度: {{ tag.popularity }}
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style lang="postcss" scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>

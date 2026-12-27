<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { renderMermaid } from '../mermaid.mjs'

const props = defineProps({
  graph: { type: String, required: true },
  drawing: { type: String, default: undefined },
})
const drawings = import.meta.glob('./drawings/*.svg', { query: '?raw', import: 'default' })
const { isDark } = useData()
const source = computed(() => decodeURIComponent(props.graph))
const theme = computed(() => isDark.value ? 'dark' : 'default')
const svg = ref('')
const failed = ref(false)
let revision = 0
let stop

async function draw() {
  const current = ++revision
  failed.value = false
  try {
    const drawn = props.drawing
      ? await drawings[`./drawings/${props.drawing}.${theme.value}.svg`]()
      : (await renderMermaid(source.value, theme.value)).svg
    if (current === revision) svg.value = drawn
  } catch {
    if (current === revision) {
      svg.value = ''
      failed.value = true
    }
  }
}

// Start after mount: Mermaid needs the browser DOM, and mounted hooks do not run during SSR.
onMounted(() => {
  stop = watch([source, theme], draw, { immediate: true })
})
onBeforeUnmount(() => {
  ++revision
  stop?.()
})
</script>

<template>
  <div class="mermaid">
    <div v-if="svg" v-html="svg" />
    <template v-else>
      <p v-if="failed" role="status">図を表示できませんでした。図の定義を表示します。</p>
      <pre><code>{{ source }}</code></pre>
    </template>
  </div>
</template>

<style scoped>
.mermaid { overflow-x: auto; margin: 16px 0; }
.mermaid :deep(svg) { display: block; margin: auto; }
</style>

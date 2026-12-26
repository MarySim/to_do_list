<script setup lang="ts">
defineProps<{ query: string }>()
const emit = defineEmits<{ 'update:query': [query: string] }>()
function onInput(event: Event) {
  if (event.currentTarget instanceof HTMLInputElement)
    emit('update:query', event.currentTarget.value)
}
</script>

<template>
  <div>
    <label for="search">Поиск задач</label>
    <input
      id="search"
      class="field"
      type="search"
      placeholder="Название задачи"
      :value="query"
      @input="onInput"
    />
  </div>
</template>

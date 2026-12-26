<script setup>
defineProps({ query: { type: String, required: true } });
defineEmits(['update:query']);
</script>

<template>
  <div>
    <label for="search">Поиск задач</label>
    <input id="search" class="field" type="search" placeholder="Название задачи"
      :value="query" @input="$emit('update:query', $event.target.value)">
  </div>
</template>

<script setup>
import TodoItem from './TodoItem.vue';
defineProps({ tasks: { type: Array, required: true }, searching: Boolean });
defineEmits(['toggle', 'edit', 'remove']);
</script>

<template>
  <p v-if="tasks.length === 0" data-empty>{{ searching ? 'Задачи не найдены.' : 'Список пока пуст.' }}</p>
  <ul v-else class="tasks" data-list aria-label="Задачи">
    <TodoItem v-for="task in tasks" :key="task.id" :task="task"
      @toggle="(id, done) => $emit('toggle', id, done)"
      @edit="(item, opener) => $emit('edit', item, opener)"
      @remove="$emit('remove', $event)" />
  </ul>
</template>

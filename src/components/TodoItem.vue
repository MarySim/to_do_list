<script setup lang="ts">
import { useId } from 'vue'
import type { Todo, TodoEvents } from '../types/todo'
const props = defineProps<{ task: Todo }>()
const emit = defineEmits<TodoEvents>()
function onToggle(event: Event) {
  if (event.currentTarget instanceof HTMLInputElement)
    emit('toggle', props.task.id, event.currentTarget.checked)
}
function onEdit(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLButtonElement)
    emit('edit', props.task, event.currentTarget)
}
const checkboxId = useId()
</script>

<template>
  <li class="task" :data-task="task.id" :data-completed="task.done">
    <input
      :id="checkboxId"
      class="task__check"
      type="checkbox"
      data-done
      :checked="task.done"
      @change="onToggle"
    />
    <label :for="checkboxId" class="task__title" data-title>{{
      task.title
    }}</label>
    <div class="task__actions">
      <button
        class="button"
        type="button"
        data-edit
        :aria-label="'Изменить задачу «' + task.title + '»'"
        @click="onEdit"
      >
        Изменить
      </button>
      <button
        class="button"
        type="button"
        data-delete
        :aria-label="'Удалить задачу «' + task.title + '»'"
        @click="$emit('remove', task.id)"
      >
        Удалить
      </button>
    </div>
  </li>
</template>

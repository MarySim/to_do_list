<script setup lang="ts">
import { useId } from 'vue'
import type { Todo } from '../domain/todo'
import type { TodoEvents } from '../types/todo'
const props = defineProps<{ task: Todo }>()
const emit = defineEmits<TodoEvents>()
const priorities = ['Низкий', 'Обычный', 'Высокий', 'Срочный']
function formatDate(value: string) {
  const day = value.slice(0, 10)
  const time = value.slice(11)
  return day.split('-').reverse().join('.') + ', ' + time
}
function onToggle(event: Event) {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return
  const checked = input.checked
  input.checked = props.task.done
  emit('toggle', props.task.id, checked)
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
    <div class="task__body">
      <label :for="checkboxId" class="task__title" data-title>{{
        task.title
      }}</label>
      <div class="task__meta">
        <span class="task__priority" :data-priority="task.priority"
          >Приоритет {{ task.priority }} · {{ priorities[task.priority] }}</span
        >
        <span v-if="task.startDate"
          >Начало:
          <time :datetime="task.startDate">{{
            formatDate(task.startDate)
          }}</time></span
        >
        <span v-if="task.dueDate"
          >Дедлайн:
          <time :datetime="task.dueDate">{{
            formatDate(task.dueDate)
          }}</time></span
        >
        <ul v-if="task.tags.length" class="task__tags" aria-label="Метки">
          <li v-for="tag in task.tags" :key="tag">{{ tag }}</li>
        </ul>
      </div>
    </div>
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

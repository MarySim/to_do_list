<script setup>
import { useId } from 'vue';
defineProps({ task: { type: Object, required: true } });
defineEmits(['toggle', 'edit', 'remove']);
const checkboxId = useId();
</script>

<template>
  <li class="task" :data-task="task.id" :data-completed="task.done">
    <input :id="checkboxId" class="task__check" type="checkbox" data-done
      :checked="task.done" @change="$emit('toggle', task.id, $event.target.checked)">
    <label :for="checkboxId" class="task__title" data-title>{{ task.title }}</label>
    <div class="task__actions">
      <button class="button" type="button" data-edit :aria-label="'Изменить задачу «' + task.title + '»'"
        @click="$emit('edit', task, $event.currentTarget)">Изменить</button>
      <button class="button" type="button" data-delete :aria-label="'Удалить задачу «' + task.title + '»'"
        @click="$emit('remove', task.id)">Удалить</button>
    </div>
  </li>
</template>

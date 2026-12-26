<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Todo, TodoDraft } from '../domain/todo'

const props = defineProps<{ task: Todo | null; error: string }>()
const emit = defineEmits<{ save: [draft: TodoDraft]; close: [] }>()
const title = ref(props.task?.title ?? '')
const startDate = ref(props.task?.startDate ?? '')
const dueDate = ref(props.task?.dueDate ?? '')
const priority = ref(props.task?.priority ?? 0)
const tags = ref(props.task?.tags.join(', ') ?? '')
const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const expanded = Boolean(
  props.task?.startDate ||
  props.task?.dueDate ||
  props.task?.priority ||
  props.task?.tags.length
)

onMounted(() => {
  dialog.value?.showModal()
  input.value?.focus()
})

function submit() {
  emit('save', {
    title: title.value,
    startDate: startDate.value || null,
    dueDate: dueDate.value || null,
    priority: priority.value,
    tags: tags.value.split(',')
  })
}
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    aria-labelledby="dialog-title"
    @close="$emit('close')"
  >
    <form class="dialog__form" @submit.prevent="submit">
      <h2 id="dialog-title">
        {{ task ? 'Редактирование задачи' : 'Новая задача' }}
      </h2>
      <label for="task-title">Название задачи</label>
      <input
        id="task-title"
        ref="input"
        v-model="title"
        class="field"
        required
        maxlength="200"
      />
      <details :open="expanded">
        <summary>Дополнительные параметры</summary>
        <div class="todo-details">
          <div>
            <label for="task-start">Начало</label>
            <input
              id="task-start"
              v-model="startDate"
              class="field"
              type="datetime-local"
            />
          </div>
          <div>
            <label for="task-due">Дедлайн</label>
            <input
              id="task-due"
              v-model="dueDate"
              class="field"
              type="datetime-local"
            />
          </div>
          <div>
            <label for="task-priority">Приоритет</label>
            <select id="task-priority" v-model="priority" class="field">
              <option :value="0">0 · Низкий</option>
              <option :value="1">1 · Обычный</option>
              <option :value="2">2 · Высокий</option>
              <option :value="3">3 · Срочный</option>
            </select>
          </div>
          <div>
            <label for="task-tags">Метки через запятую</label>
            <input id="task-tags" v-model="tags" class="field" type="text" />
          </div>
        </div>
      </details>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="dialog__actions">
        <button class="button" type="button" @click="dialog?.close()">
          Отмена
        </button>
        <button class="button button--primary" type="submit">Сохранить</button>
      </div>
    </form>
  </dialog>
</template>

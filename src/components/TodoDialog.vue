<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Todo } from '../types/todo'

const props = defineProps<{ task: Todo | null }>()
const emit = defineEmits<{ save: [title: string]; close: [] }>()
const title = ref(props.task?.title ?? '')
const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<HTMLInputElement | null>(null)

onMounted(() => {
  dialog.value?.showModal()
  input.value?.focus()
})

function submit() {
  const cleanTitle = title.value.trim()
  if (!cleanTitle) {
    input.value?.setCustomValidity('Введите название задачи.')
    input.value?.reportValidity()
    return
  }
  emit('save', cleanTitle)
  dialog.value?.close()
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
        @input="input?.setCustomValidity('')"
      />
      <div class="dialog__actions">
        <button class="button" type="button" @click="dialog?.close()">
          Отмена
        </button>
        <button class="button button--primary" type="submit">Сохранить</button>
      </div>
    </form>
  </dialog>
</template>

<script setup>
defineProps({ dark: Boolean });
defineEmits(['toggle']);
</script>

<template>
  <button class="button" type="button" data-theme-toggle :aria-pressed="dark" @click="$emit('toggle')">
    Тёмная тема
  </button>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  selectedDate: { type: String, required: true },
});
const emit = defineEmits(["add"]);

const title = ref("");
const description = ref("");
const taskDate = ref(props.selectedDate);
const points = ref(10);
const error = ref("");

watch(() => props.selectedDate, (newDate) => {
  taskDate.value = newDate;
});

function submit() {
  error.value = "";
  if (!title.value.trim()) {
    error.value = "Please enter a task name.";
    return;
  }
  emit("add", {
    title: title.value.trim(),
    description: description.value.trim(),
    taskDate: taskDate.value,
    points: Number(points.value),
  });
  title.value = "";
  description.value = "";
  points.value = 10;
}
</script>

<template>
  <form class="task-form" @submit.prevent="submit">
    <label class="full-field">
      Task name
      <input v-model="title" placeholder="What would you like to accomplish?" maxlength="120" required />
    </label>
    <label class="full-field">
      Notes (optional)
      <input v-model="description" placeholder="Add a few details..." maxlength="300" />
    </label>
    <div class="form-row">
      <label>
        Date
        <input v-model="taskDate" type="date" required />
      </label>
      <label>
        Points
        <input v-model.number="points" type="number" min="0" max="1000" required />
      </label>
      <button type="submit" class="add-task-button">+ Add task</button>
    </div>
    <p v-if="error" class="form-error">{{ error }}</p>
  </form>
</template>

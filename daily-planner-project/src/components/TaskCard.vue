<script setup>
defineProps({
  task: { type: Object, required: true },
});
const emit = defineEmits(["complete", "edit", "delete"]);
</script>

<template>
  <article class="task-card" :class="{ completed: task.completed }">
    <div class="task-check">
      <span v-if="task.completed">✓</span>
      <span v-else>•</span>
    </div>
    <div class="task-details">
      <h3>{{ task.title }}</h3>
      <p v-if="task.description">{{ task.description }}</p>
      <span v-if="task.completed" class="task-points">
        ✧ {{ task.points }} points earned
      </span>

      <span v-else class="task-points"> ✧ Mystery points (5–25) </span>
    </div>
    <div class="task-actions">
      <button
        v-if="!task.completed"
        class="complete-button"
        @click="emit('complete')"
      >
        Complete
      </button>
      <span v-else class="completed-label">Completed</span>
      <button v-if="!task.completed" class="text-button" @click="emit('edit')">
        Edit
      </button>
      <button class="text-button delete-button" @click="emit('delete')">
        Delete
      </button>
    </div>
  </article>
</template>

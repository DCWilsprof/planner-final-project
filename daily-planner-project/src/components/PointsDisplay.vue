<script setup>
defineProps({
  points: { type: Number, default: 0 },
  completed: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
});
</script>

<template>
  <section class="points-banner">
    <div class="points-copy">
      <span class="points-icon">✧</span>
      <div>
        <p class="eyebrow">YOUR REWARD BALANCE</p>
        <strong>{{ points }} <span>points</span></strong>
      </div>
    </div>
    <div class="progress-copy">
      <span>{{ completed }} of {{ total }} tasks completed</span>
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: total ? (completed / total * 100) + '%' : '0%' }"
        ></div>
      </div>
    </div>
  </section>
</template>

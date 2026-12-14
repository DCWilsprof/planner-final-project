<script setup>
import { computed } from "vue";

const props = defineProps({
  tasks: { type: Array, default: () => [] },
  holidays: { type: Array, default: () => [] },
  selectedDate: { type: String, required: true },
  currentMonth: { type: Date, required: true },
});

const emit = defineEmits(["select-date", "change-month"]);

const monthLabel = computed(() =>
  props.currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  }),
);

const calendarDays = computed(() => {
  const year = props.currentMonth.getFullYear();
  const month = props.currentMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - mondayOffset);
  const days = [];

  for (let i = 0; i < 42; i++) {
    const date = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + i,
    );
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    days.push({
      dateString,
      number: date.getDate(),
      inMonth: date.getMonth() === month,
      taskCount: props.tasks.filter((task) => task.task_date === dateString)
        .length,
      hasIncomplete: props.tasks.some(
        (task) => task.task_date === dateString && !task.completed,
      ),
      holiday: props.holidays.find((holiday) => holiday.date === dateString),
    });
  }
  return days;
});
</script>

<template>
  <div class="calendar-toolbar">
    <button
      class="calendar-arrow"
      aria-label="Previous month"
      @click="emit('change-month', -1)"
    >
      ‹
    </button>
    <h3>{{ monthLabel }}</h3>
    <button
      class="calendar-arrow"
      aria-label="Next month"
      @click="emit('change-month', 1)"
    >
      ›
    </button>
  </div>

  <div class="calendar-grid">
    <div
      v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']"
      :key="day"
      class="weekday"
    >
      {{ day }}
    </div>
    <button
      v-for="day in calendarDays"
      :key="day.dateString"
      class="calendar-day"
      :class="{
        'outside-month': !day.inMonth,
        selected: selectedDate === day.dateString,
        'has-tasks': day.taskCount > 0,
        'has-holiday': day.holiday,
      }"
      @click="emit('select-date', day.dateString)"
    >
      <span>{{ day.number }}</span>

      <small v-if="day.holiday" class="holiday-label">
        {{ day.holiday.name }}
      </small>
      <small v-if="day.taskCount"
        >{{ day.taskCount }} {{ day.taskCount === 1 ? "task" : "tasks" }}</small
      >
      <i v-if="day.hasIncomplete" class="day-dot"></i>
      <i v-else-if="day.taskCount" class="day-dot completed-dot"></i>
    </button>
  </div>
</template>

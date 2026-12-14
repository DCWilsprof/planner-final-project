<script setup>
import { ref, computed, onMounted, watch } from "vue";
import AppHeader from "./components/AppHeader.vue";
import PointsDisplay from "./components/PointsDisplay.vue";
import CalendarView from "./components/CalendarView.vue";
import TaskForm from "./components/TaskForm.vue";
import TaskCard from "./components/TaskCard.vue";
import RewardStore from "./components/RewardStore.vue";

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const today = localDateString(new Date());
const selectedDate = ref(today);
const currentMonth = ref(
  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
);
const tasks = ref([]);
const rewards = ref([]);
const purchases = ref([]);
const holidays = ref([]);
const points = ref(0);
const loading = ref(false);
const error = ref("");
const activeTab = ref("planner");

const selectedTasks = computed(() =>
  tasks.value.filter((task) => task.task_date === selectedDate.value),
);

const completedToday = computed(
  () => selectedTasks.value.filter((task) => task.completed).length,
);

async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  if (!text.trim()) {
    throw new Error(`Empty response from ${url} (Status: ${response.status})`);
  }

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON from ${url} (Status: ${response.status})`);
  }

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

async function loadHolidays() {
  const year = currentMonth.value.getFullYear();

  try {
    const years = [year - 1, year, year + 1];

    const holidayData = await Promise.all(
      years.map((holidayYear) => request(`/api/holidays/${holidayYear}`)),
    );

    // Prevent an older request from replacing the current year's data.
    if (currentMonth.value.getFullYear() === year) {
      holidays.value = holidayData.flat();
    }
  } catch (err) {
    console.error("Could not load holidays:", err.message);

    if (currentMonth.value.getFullYear() === year) {
      holidays.value = [];
    }
  }
}

async function loadData() {
  loading.value = true;
  error.value = "";
  try {
    const [taskData, rewardData, purchaseData, summary] = await Promise.all([
      request("/api/tasks"),
      request("/api/rewards"),
      request("/api/purchases"),
      request("/api/summary"),
    ]);
    tasks.value = taskData;
    rewards.value = rewardData;
    purchases.value = purchaseData;
    points.value = summary.points;
  } catch (err) {
    error.value = err.message || "Couldn't load the planner. Please try again.";
  } finally {
    loading.value = false;
  }
}

async function addTask(task) {
  try {
    await request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

async function completeTask(task) {
  try {
    const result = await request(`/api/tasks/${task.id}/complete`, {
      method: "POST",
    });
    await loadData();
    error.value = "";
    alert(result.message);
  } catch (err) {
    error.value = err.message;
  }
}

async function deleteTask(task) {
  if (!confirm(`Delete "${task.title}"?`)) return;
  try {
    await request(`/api/tasks/${task.id}`, { method: "DELETE" });
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

async function editTask(task) {
  const title = prompt("Edit task name:", task.title);
  if (title === null) return;
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    error.value = "Task name cannot be blank.";
    return;
  }
  try {
    await request(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: cleanTitle }),
    });
    await loadData();
    error.value = "";
  } catch (err) {
    error.value = err.message;
  }
}

async function addReward(reward) {
  try {
    await request("/api/rewards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reward),
    });
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

async function buyReward(reward) {
  try {
    const result = await request(`/api/rewards/${reward.id}/purchase`, {
      method: "POST",
    });
    await loadData();
    alert(result.message);
  } catch (err) {
    error.value = err.message;
  }
}

function changeMonth(amount) {
  currentMonth.value = new Date(
    currentMonth.value.getFullYear(),
    currentMonth.value.getMonth() + amount,
    1,
  );
}

onMounted(loadData);

watch(() => currentMonth.value.getFullYear(), loadHolidays, {
  immediate: true,
});
</script>

<template>
  <div class="app-shell">
    <AppHeader />

    <PointsDisplay
      :points="points"
      :completed="tasks.filter((task) => task.completed).length"
      :total="tasks.length"
    />

    <nav class="main-nav" aria-label="Main navigation">
      <button
        :class="{ active: activeTab === 'planner' }"
        @click="activeTab = 'planner'"
      >
        My Planner
      </button>
      <button
        :class="{ active: activeTab === 'rewards' }"
        @click="activeTab = 'rewards'"
      >
        Reward Store
      </button>
    </nav>

    <p v-if="error" class="error-message" role="alert">{{ error }}</p>
    <p v-if="loading" class="loading-message">Loading your planner...</p>

    <main v-if="activeTab === 'planner'" class="main-content">
      <section class="calendar-panel panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">PLAN YOUR TIME</p>
            <h2>My Calendar</h2>
          </div>
          <span class="today-label">{{ completedToday }} completed today</span>
        </div>

        <CalendarView
          :tasks="tasks"
          :holidays="holidays"
          :selected-date="selectedDate"
          :current-month="currentMonth"
          @select-date="selectedDate = $event"
          @change-month="changeMonth"
        />
      </section>

      <section class="tasks-panel panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">YOUR DAILY CHECKLIST</p>
            <h2>
              {{
                selectedDate === today
                  ? "Today's Tasks"
                  : "Tasks for " + selectedDate
              }}
            </h2>
          </div>
          <span class="task-total">{{ selectedTasks.length }} tasks</span>
        </div>

        <TaskForm :selected-date="selectedDate" @add="addTask" />

        <div v-if="selectedTasks.length" class="task-list">
          <TaskCard
            v-for="task in selectedTasks"
            :key="task.id"
            :task="task"
            @complete="completeTask(task)"
            @edit="editTask(task)"
            @delete="deleteTask(task)"
          />
        </div>
        <div v-else class="empty-state">
          <span class="empty-icon">✦</span>
          <h3>No tasks scheduled</h3>
          <p>Add a task above to start planning this day.</p>
        </div>
      </section>
    </main>

    <main v-else class="main-content">
      <RewardStore
        :rewards="rewards"
        :purchases="purchases"
        :points="points"
        @buy="buyReward"
        @add="addReward"
      />
    </main>
  </div>
</template>

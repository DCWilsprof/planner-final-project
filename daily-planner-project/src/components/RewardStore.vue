<script setup>
import { ref } from "vue";

defineProps({
  rewards: { type: Array, default: () => [] },
  purchases: { type: Array, default: () => [] },
  points: { type: Number, default: 0 },
});
const emit = defineEmits(["buy", "add"]);

const showForm = ref(false);
const name = ref("");
const description = ref("");
const cost = ref(50);
const icon = ref("🎁");
const error = ref("");

function submitReward() {
  error.value = "";
  if (!name.value.trim()) {
    error.value = "Please enter a reward name.";
    return;
  }
  emit("add", {
    name: name.value.trim(),
    description: description.value.trim(),
    cost: Number(cost.value),
    icon: icon.value.trim() || "🎁",
  });
  name.value = "";
  description.value = "";
  cost.value = 50;
  icon.value = "🎁";
  showForm.value = false;
}
</script>

<template>
  <section class="panel reward-panel">
    <div class="section-heading">
      <div>
        <p class="eyebrow">A LITTLE SOMETHING TO LOOK FORWARD TO</p>
        <h2>Reward Store</h2>
        <p class="muted-copy">
          Use your points to redeem rewards you add to your store.
        </p>
      </div>
      <div class="store-balance">✧ {{ points }} pts</div>
    </div>

    <button
      class="secondary-button add-reward-toggle"
      @click="showForm = !showForm"
    >
      {{ showForm ? "Close form" : "+ Create a reward" }}
    </button>

    <form v-if="showForm" class="reward-form" @submit.prevent="submitReward">
      <label
        >Reward name
        <input
          v-model="name"
          maxlength="80"
          required
          placeholder="Example: Pick the weekend activity"
      /></label>
      <label
        >Description
        <input
          v-model="description"
          maxlength="200"
          placeholder="What does this reward mean?"
      /></label>
      <div class="form-row">
        <label>Icon <input v-model="icon" maxlength="4" /></label>
        <label
          >Point cost
          <input
            v-model.number="cost"
            type="number"
            min="1"
            max="100000"
            required
        /></label>
        <button type="submit">Save reward</button>
      </div>
      <p v-if="error" class="form-error">{{ error }}</p>
    </form>

    <div v-if="rewards.length" class="reward-grid">
      <article v-for="reward in rewards" :key="reward.id" class="reward-card">
        <div class="reward-icon">{{ reward.icon }}</div>
        <h3>{{ reward.name }}</h3>
        <p>{{ reward.description || "A reward you created for yourself." }}</p>
        <div class="reward-card-footer">
          <strong>{{ reward.cost }} pts</strong>
          <button :disabled="points < reward.cost" @click="emit('buy', reward)">
            {{ points >= reward.cost ? "Redeem" : "Not enough points" }}
          </button>
        </div>
      </article>
    </div>
    <div v-else class="empty-state">
      <h3>Your reward shelf is empty</h3>
      <p>Create a reward to give yourself something to work toward.</p>
    </div>

    <div class="purchase-history">
      <h3>Recently redeemed</h3>

      <p v-if="!purchases.length" class="muted-copy">
        Your redeemed rewards will appear here.
      </p>

      <ul v-else>
        <li v-for="purchase in purchases" :key="purchase.id">
          <div>
            <span> {{ purchase.icon }} {{ purchase.reward_name }} </span>

            <p v-if="purchase.description" class="muted-copy">
              {{ purchase.description }}
            </p>
          </div>

          <strong>-{{ purchase.points_spent }} pts</strong>
        </li>
      </ul>
    </div>
  </section>
</template>

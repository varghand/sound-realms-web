<template>
  <div
    v-if="visible"
    class="consent-banner"
    role="dialog"
    aria-label="Analytics consent"
  >
    <p>
      We'd like to use Google Analytics to count visits to this site. It sets
      cookies and sends anonymous usage data to Google. We never track your
      account or checkout pages. See our
      <a :href="privacyUrl">privacy policy</a>.
    </p>
    <div class="consent-actions">
      <button
        type="button"
        @click="choose('denied')"
      >
        Decline
      </button>
      <button
        type="button"
        class="accept"
        @click="choose('granted')"
      >
        Accept analytics
      </button>
    </div>
  </div>
</template>

<script>
import { computed } from "vue";
import { consent, settingsOpen, setConsent } from "../analytics";
import { PRIVACY_URL } from "../legal";

export default {
  setup() {
    const visible = computed(() => consent.value === null || settingsOpen.value);
    return {
      visible,
      privacyUrl: PRIVACY_URL,
      choose: setConsent,
    };
  },
};
</script>

<style scoped>
.consent-banner {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background: #333333;
  color: #ffffff;
  padding: 16px 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
  justify-content: center;
}
.consent-banner p {
  margin: 0;
  max-width: 680px;
}
.consent-banner a {
  color: #d9b8e6;
}
.consent-actions {
  display: flex;
  gap: 12px;
}
.consent-actions button {
  padding: 8px 16px;
  border: 1px solid #d9b8e6;
  background: transparent;
  color: #ffffff;
  cursor: pointer;
  font: inherit;
}
.consent-actions .accept {
  background: #d9b8e6;
  color: #333333;
}
</style>

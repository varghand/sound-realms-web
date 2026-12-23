<template>
  <nav
    class="legal-links"
    aria-label="Legal"
  >
    <a :href="privacyUrl">Privacy policy</a>
    <a :href="contactHref">Contact</a>
    <button
      type="button"
      @click="openSettings"
    >
      Cookie settings
    </button>
  </nav>
</template>

<script>
import { openConsentSettings } from "../analytics";
import { CONTACT_EMAIL, PRIVACY_URL } from "../legal";

export default {
  setup() {
    return {
      privacyUrl: PRIVACY_URL,
      contactHref: `mailto:${CONTACT_EMAIL}`,
      openSettings: openConsentSettings,
    };
  },
};
</script>

<style scoped>
.legal-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  justify-content: center;
  padding: 16px 20px;
  background: #333333;
}
.legal-links a,
.legal-links button {
  color: #d9b8e6;
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
</style>

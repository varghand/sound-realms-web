<template>
  <router-view />
  <LegalLinks />
  <ConsentBanner />
</template>

<script>
import ConsentBanner from "./components/ConsentBanner.vue";
import LegalLinks from "./components/LegalLinks.vue";

export default {
  components: { ConsentBanner, LegalLinks },
};
</script>

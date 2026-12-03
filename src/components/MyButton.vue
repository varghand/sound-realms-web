
<template>
  <button
    :class="{ invertedButton: inverted, disabledButton: disabled }"
    @click="buttonPressed"
  >
    <slot />
  </button>
</template>

<script>
export default {
  props: {
    inverted: {
      type: Boolean,
      required: false,
    },
    click: {
      type: Function,
      default: null,
    },
    href: {
      type: String,
      default: "",
    },
    external: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      required: false,
    },
  },
  methods: {
    buttonPressed(event) {
      event.preventDefault();

      if (this.disabled) {
        return;
      }

      if (this.click) {
        this.click();
        return;
      }

      if (this.href.includes("soundrealms.com")) {
        window.open(this.href, '_self');
        return;
      }

      if (this.external) {
        window.open(this.href, '_blank');
        return;
      }

      this.$router.push(this.href);
    },
  },
};
</script>

<style scoped>
button {
  background-color: #6c3688;
  color: white;
  font-size: 18px;
  text-align: center;
  border-radius: 5px;
  border: 2px;
  padding: 10px 25px;
  margin: 0px 15px;
  font-family: HamletOrNot, Verdana, Georgia, serif;
  cursor: pointer;
  opacity: 1;
  transition: 0.3s;
  box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19);

}

.invertedButton {
  background-color: white;
  color: black;
}

.invertedButton:hover {
  background-color: #6a0000;
  color: white;
}

.disabledButton {
  background-color: white;
  color: #767676;
  cursor: auto;
}
.disabledButton:hover {
  opacity: 0.8;
  background-color: white;
  color: #767676;
}

button:hover {
  background-color: #6a0000;
  color: white;
}

button:focus-visible {
  outline: 3px solid #512267;
  outline-offset: 3px;
}
</style>

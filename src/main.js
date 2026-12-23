import { createApp } from "vue";
import VueGtag from "vue-gtag-next";
import { Amplify } from "aws-amplify";
import { createStore } from "vuex";
import VuexPersistence from "vuex-persist";
import App from "./App.vue";
import router from "./router";
import config from "./config";
import { initMonitoring } from "./monitoring";
import { GA_ID, analyticsEnabled } from "./analytics";

import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faXmark,
  faTrash,
  faCartShopping,
} from "@fortawesome/free-solid-svg-icons";
import { faUserSecret } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
library.add(faXmark);
library.add(faTrash);
library.add(faCartShopping);
library.add(faUserSecret);

Amplify.configure({
  Auth: {
    Cognito: config.cognito,
  },
});

const vuexLocal = new VuexPersistence({
  storage: window.localStorage,
  // Never persist the ID token or email; fetch them from the auth session on demand.
  reducer: (state) => ({
    ...state,
    user: state.user ? { username: state.user.username, userId: state.user.userId } : null,
  }),
});

const store = createStore({
  state() {
    return {
      user: null,
      unlockedAdventures: [],
    };
  },
  mutations: {
    setUser(state, user) {
      state.user = user;
    },
    setUnlockedAdventures(state, unlockedAdventures) {
      state.unlockedAdventures = unlockedAdventures;
    },
  },
  plugins: [vuexLocal.plugin],
});

const app = createApp(App);
initMonitoring(app, router);

app
  .use(router)
  .use(store)
  .use(VueGtag, {
    // Nothing is loaded or sent to Google until the visitor accepts analytics.
    isEnabled: analyticsEnabled(),
    property: {
      id: GA_ID,
      params: {
        send_page_view: false,
      },
    },
  })
  .component("font-awesome-icon", FontAwesomeIcon)
  .mount("#app");

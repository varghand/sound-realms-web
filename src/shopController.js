import config from "./config";
import profileController from "./profileController";

const helpers = {
  async checkout(products, userEmail) {
    if (!userEmail) {
      const user = await profileController.getCurrentUser();
      userEmail = user.email;
    }
    userEmail = userEmail.trim().toLowerCase();

    const response = await fetch(
      config.api.checkoutSessionUrl,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          products,
          baseUrl: window.location.origin,
          email: userEmail,
        }),
      }
    );
    // The backend answers 303 with a JSON body ({ redirect_url }) and no
    // Location header, so response.ok (200-299) is false even on success.
    if (!response.ok && response.status !== 303) {
      throw new Error(
        `Could not create checkout session (HTTP ${response.status})`
      );
    }
    const jsonBody = await response.json();
    const redirectUri = jsonBody.redirect_url;
    if (!redirectUri) {
      throw new Error("Checkout session did not include a redirect URL");
    }
    window.location.href = redirectUri;
  },
};

export default helpers;

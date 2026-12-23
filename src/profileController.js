import {
  getCurrentUser,
  signIn,
  signUp,
  confirmSignUp,
  resetPassword,
  confirmResetPassword,
  signOut,
  fetchAuthSession,
  resendSignUpCode,
  deleteUser,
} from "@aws-amplify/auth";

const helpers = {
  async signIn(username, password) {
    if (username.includes("@")) {
      username = username.trim().toLowerCase();
    }

    try {
      await this.handleSignOut();
      const signInRes = await signIn({
        username: username.trim(),
        password: password.trim(),
      });
      if (!signInRes.isSignedIn && signInRes.nextStep.signInStep === "CONFIRM_SIGN_UP") {
        throw new Error("CONFIRM_SIGN_UP");
      }
      const user = await getCurrentUser();
      return user;
    } catch (error) {
      console.error("error signing in", error);
      throw error;
    }
  },
  async getCurrentUser() {
    try {
      const user = await getCurrentUser();
      user.email = await this.getUserEmail();
      user.idToken = await this.getIdToken();
      return user;
    } catch (err) {
      console.error(err);
      await this.handleSignOut();
      return null;
    }
  },
  async getIdToken() {
    try {
      const { idToken } = (await fetchAuthSession()).tokens ?? {};
      return idToken.toString();
    } catch (err) {
      console.error(err);
      return "";
    }
  },
  async getUserEmail() {
    try {
      const { idToken } = (await fetchAuthSession()).tokens ?? {};
      return idToken.payload.email;
    } catch (err) {
      console.error(err);
      return "";
    }
  },
  async handleSignUp({ username, password, email }) {
    try {
      const signupResult = await signUp({
        username: username.trim(),
        password: password.trim(),
        attributes: { email: email.trim().toLowerCase() },
        options: {
          userAttributes: {
            email,
          },
          autoSignIn: true,
        },
      });
      return signupResult.user;
    } catch (error) {
      console.error("error signing up:", error);
      throw error;
    }
  },
  async confirmSignUp({ username, confirmationCode }) {
    try {
      await confirmSignUp({
        username: username.trim(),
        confirmationCode: confirmationCode.trim(),
      });
    } catch (error) {
      console.error("error confirming sign up", error);
      throw error;
    }
  },
  async resendSignUpCode(username) {
    try {
      await resendSignUpCode({
        username: username.trim(),
      });
    } catch (error) {
      console.error("error resending signup code", error);
      throw error;
    }
  },
  async handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      console.error("error signing out: ", error);
    }
  },
  async sendPasswordResetCode(username) {
    if (username.includes("@")) {
      username = username.trim().toLowerCase();
    }

    try {
      await resetPassword({ username: username.trim() });
    } catch (error) {
      console.error(error.message);
      if (error.message.includes("no registered/verified email")) {
        throw new Error("CONFIRM_SIGN_UP", { cause: error });
      }
      throw error;
    }
  },
  async handleConfirmResetPassword({ username, confirmationCode, newPassword }) {
    if (username.includes("@")) {
      username = username.trim().toLowerCase();
    }

    try {
      await confirmResetPassword({
        username: username.trim(),
        confirmationCode: confirmationCode.trim(),
        newPassword: newPassword.trim(),
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  },
  async deleteUserAccount() {
    try {
      await deleteUser();
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
};

export default helpers;

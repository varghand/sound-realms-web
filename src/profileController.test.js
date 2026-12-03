import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@aws-amplify/auth", () => ({
  getCurrentUser: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
  confirmSignUp: vi.fn(),
  resetPassword: vi.fn(),
  confirmResetPassword: vi.fn(),
  signOut: vi.fn(),
  fetchAuthSession: vi.fn(),
  resendSignUpCode: vi.fn(),
  deleteUser: vi.fn(),
}));

import * as auth from "@aws-amplify/auth";
import profileController from "./profileController";

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
  auth.signOut.mockResolvedValue();
});

function mockSession(token = "jwt", email = "me@example.com") {
  auth.fetchAuthSession.mockResolvedValue({
    tokens: { idToken: { toString: () => token, payload: { email } } },
  });
}

describe("profileController.signIn", () => {
  it("normalizes an email username and trims the password", async () => {
    auth.signIn.mockResolvedValue({ isSignedIn: true });
    auth.getCurrentUser.mockResolvedValue({ username: "u" });

    await profileController.signIn("  Me@Example.COM ", " secret ");

    expect(auth.signIn).toHaveBeenCalledWith({
      username: "me@example.com",
      password: "secret",
    });
  });

  it("keeps the case of a non-email username", async () => {
    auth.signIn.mockResolvedValue({ isSignedIn: true });
    auth.getCurrentUser.mockResolvedValue({});

    await profileController.signIn("HeroName", "pw");

    expect(auth.signIn).toHaveBeenCalledWith({ username: "HeroName", password: "pw" });
  });

  it("throws CONFIRM_SIGN_UP when the account is unconfirmed", async () => {
    auth.signIn.mockResolvedValue({
      isSignedIn: false,
      nextStep: { signInStep: "CONFIRM_SIGN_UP" },
    });

    await expect(profileController.signIn("a", "b")).rejects.toThrow("CONFIRM_SIGN_UP");
  });
});

describe("profileController.getCurrentUser", () => {
  it("adds the email and id token to the user", async () => {
    auth.getCurrentUser.mockResolvedValue({ username: "u" });
    mockSession("jwt-1", "me@example.com");

    expect(await profileController.getCurrentUser()).toEqual({
      username: "u",
      email: "me@example.com",
      idToken: "jwt-1",
    });
  });

  it("signs out and returns null when there is no signed-in user", async () => {
    auth.getCurrentUser.mockRejectedValue(new Error("not signed in"));

    expect(await profileController.getCurrentUser()).toBeNull();
    expect(auth.signOut).toHaveBeenCalled();
  });
});

describe("profileController token helpers", () => {
  it("return empty strings when there is no session", async () => {
    auth.fetchAuthSession.mockResolvedValue({});

    expect(await profileController.getIdToken()).toBe("");
    expect(await profileController.getUserEmail()).toBe("");
  });
});

describe("profileController.sendPasswordResetCode", () => {
  it("normalizes an email username", async () => {
    auth.resetPassword.mockResolvedValue({});

    await profileController.sendPasswordResetCode(" Me@Example.com ");

    expect(auth.resetPassword).toHaveBeenCalledWith({ username: "me@example.com" });
  });

  it("maps an unverified-email error to CONFIRM_SIGN_UP", async () => {
    auth.resetPassword.mockRejectedValue(new Error("no registered/verified email"));

    await expect(profileController.sendPasswordResetCode("a")).rejects.toThrow(
      "CONFIRM_SIGN_UP"
    );
  });
});

describe("profileController sign-up", () => {
  it("trims and lowercases the email on sign-up", async () => {
    auth.signUp.mockResolvedValue({ user: { id: 1 } });

    await profileController.handleSignUp({
      username: " hero ",
      password: " pw ",
      email: " Hero@Example.com ",
    });

    const arg = auth.signUp.mock.calls[0][0];
    expect(arg.username).toBe("hero");
    expect(arg.password).toBe("pw");
    expect(arg.attributes.email).toBe("hero@example.com");
  });

  it("trims the confirmation code", async () => {
    auth.confirmSignUp.mockResolvedValue({});

    await profileController.confirmSignUp({ username: " u ", confirmationCode: " 123 " });

    expect(auth.confirmSignUp).toHaveBeenCalledWith({
      username: "u",
      confirmationCode: "123",
    });
  });
});

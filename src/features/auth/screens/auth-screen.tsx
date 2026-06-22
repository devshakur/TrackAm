import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AuthDivider } from "@/features/auth/components/auth-divider";
import { AuthPrimaryButton } from "@/features/auth/components/auth-primary-button";
import { AuthTabSwitcher } from "@/features/auth/components/auth-tab-switcher";
import { AuthTextInput } from "@/features/auth/components/auth-text-input";
import { SocialLoginRow } from "@/features/auth/components/social-login-row";
import { useAuth } from "@/features/auth/context/auth-context";
import type { AuthMode } from "@/features/auth/types/auth.types";
import { Spacing } from "@/shared/constants/theme";
import { AppFontFamily } from "@/shared/constants/typography";

type LoginForm = {
  email: string;
  password: string;
};

type RegisterForm = {
  fullName: string;
  email: string;
  password: string;
};

const emptyLoginForm: LoginForm = { email: "", password: "" };
const emptyRegisterForm: RegisterForm = {
  fullName: "",
  email: "",
  password: "",
};

export default function AuthScreen() {
  const {
    signIn,
    signUp,
    signInWithGoogle,
    signInWithApple,
    isAppleSignInAvailable,
  } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [loginForm, setLoginForm] = useState<LoginForm>(emptyLoginForm);
  const [registerForm, setRegisterForm] =
    useState<RegisterForm>(emptyRegisterForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(
    null,
  );

  function updateLoginForm<K extends keyof LoginForm>(
    field: K,
    value: LoginForm[K],
  ) {
    setLoginForm((current) => ({ ...current, [field]: value }));
  }

  function updateRegisterForm<K extends keyof RegisterForm>(
    field: K,
    value: RegisterForm[K],
  ) {
    setRegisterForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSocialSignIn(
    provider: "google" | "apple",
    action: () => Promise<void>,
  ) {
    setError(null);
    setSocialLoading(provider);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSocialLoading(null);
    }
  }

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await signIn(loginForm.email, loginForm.password);
      } else {
        await signUp(
          registerForm.fullName,
          registerForm.email,
          registerForm.password,
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setError(null);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {mode === "register" ? (
            <View style={styles.registerHeader}>
              <Text style={styles.registerTitle}>Create an account</Text>
              <Text style={styles.registerSubtitle}>
                Already have an account?{" "}
                <Text onPress={() => switchMode("login")} style={styles.link}>
                  Log in
                </Text>
              </Text>
            </View>
          ) : (
            <View style={styles.loginHeader}>
              <Text style={styles.loginTitle}>
                Find It Faster.{"\n"}Protect It Better.
              </Text>
              <Text style={styles.loginSubtitle}>
                Real-time device tracking, instant alerts, and peace of mind
                wherever you go.
              </Text>
            </View>
          )}

          <AuthTabSwitcher mode={mode} onModeChange={switchMode} />

          <View style={styles.form}>
            {mode === "register" ? (
              <AuthTextInput
                autoCapitalize="words"
                autoComplete="name"
                label="Full Name"
                onChangeText={(value) => updateRegisterForm("fullName", value)}
                placeholder="John Doe Shakur"
                value={registerForm.fullName}
              />
            ) : null}

            <AuthTextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              label="Email Address"
              onChangeText={(value) =>
                mode === "login"
                  ? updateLoginForm("email", value)
                  : updateRegisterForm("email", value)
              }
              placeholder="testemail@gmail.com"
              value={mode === "login" ? loginForm.email : registerForm.email}
            />

            <AuthTextInput
              autoComplete={mode === "login" ? "password" : "new-password"}
              label="Password"
              onChangeText={(value) =>
                mode === "login"
                  ? updateLoginForm("password", value)
                  : updateRegisterForm("password", value)
              }
              placeholder="••••••••"
              secureTextEntry
              value={
                mode === "login" ? loginForm.password : registerForm.password
              }
            />

            {mode === "login" ? (
              <View style={styles.loginOptions}>
                <Pressable accessibilityRole="button" hitSlop={8}>
                  <Text style={styles.forgotText}>Forgot Password</Text>
                </Pressable>
              </View>
            ) : null}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <AuthPrimaryButton
              label={mode === "login" ? "Login" : "Register"}
              loading={loading}
              onPress={handleSubmit}
            />
          </View>

          <AuthDivider />
          <SocialLoginRow
            appleDisabled={!isAppleSignInAvailable}
            googleLoading={socialLoading === "google"}
            appleLoading={socialLoading === "apple"}
            onGooglePress={() => handleSocialSignIn("google", signInWithGoogle)}
            onApplePress={() => handleSocialSignIn("apple", signInWithApple)}
          />

          {mode === "login" ? (
            <Text style={styles.footer}>
              Don&apos;t have an account?{" "}
              <Text onPress={() => switchMode("register")} style={styles.link}>
                Sign up
              </Text>
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  registerHeader: {
    gap: Spacing.two,
  },
  registerTitle: {
    fontSize: 28,
    fontFamily: AppFontFamily.bold,
    color: "#111827",
  },
  registerSubtitle: {
    fontSize: 14,
    fontFamily: AppFontFamily.regular,
    color: "#6B7280",
  },
  loginHeader: {
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  loginTitle: {
    fontSize: 26,
    fontFamily: AppFontFamily.bold,
    color: "#111827",
    textAlign: "center",
    lineHeight: 34,
  },
  loginSubtitle: {
    fontSize: 14,
    fontFamily: AppFontFamily.regular,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 300,
  },
  form: {
    gap: Spacing.three,
  },
  loginOptions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  forgotText: {
    fontSize: 14,
    fontFamily: AppFontFamily.semiBold,
    color: "#111827",
  },
  error: {
    fontSize: 14,
    fontFamily: AppFontFamily.regular,
    color: "#DC2626",
  },
  footer: {
    textAlign: "center",
    fontSize: 14,
    fontFamily: AppFontFamily.regular,
    color: "#6B7280",
    marginTop: Spacing.two,
  },
  link: {
    fontFamily: AppFontFamily.bold,
    color: "#111827",
  },
});

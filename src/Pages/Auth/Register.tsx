import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/Layouts/AppLayout";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { CaptchaField } from "@/components/CaptchaField";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import {
  TurnstileWidget,
  isTurnstileConfigured,
} from "@/components/TurnstileWidget";
import { useAuthStore } from "@/stores/auth";

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [honey, setHoney] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [captchaId, setCaptchaId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { registerCustomer } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }
    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    if (phone.trim() && !/^[\d\s+\-()]{7,20}$/.test(phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (isTurnstileConfigured() && !turnstileToken) {
      setError("Please complete the security verification challenge.");
      return;
    }

    if (!captchaCode.trim() && !captchaToken) {
      setError(
        "Please enter the security verification code shown in the image.",
      );
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await registerCustomer({
        name,
        email,
        phone: phone.trim() || undefined,
        password,
        password_confirmation: passwordConfirmation,
        _honey: honey,
        captcha_id: captchaId,
        captcha_code: captchaCode.trim(),
        ...(captchaToken ? { captcha_token: captchaToken } : {}),
        ...(turnstileToken ? { turnstile_token: turnstileToken } : {}),
      });
      const urlParams = new URLSearchParams(window.location.search);
      const rawRedirect = urlParams.get("redirect") || "/account/orders";
      const safeRedirect =
        rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : "/account/orders";
      navigate(safeRedirect);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      setCaptchaResetKey((k) => k + 1);
      setError(apiMsg || "Registration failed. Please verify your details.");
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = () => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  };

  const strength = getPasswordStrength();

  return (
    <AppLayout currentPath="/register">
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wide">
              Create account
            </h1>
            <p className="text-base text-[#A09FA8]">
              Track shipments, save items, and submit custom commissions.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#181818] border border-[#E5605A] rounded-[6px] text-sm text-[#E5605A]">
              {error}
            </div>
          )}

          <GoogleLoginButton
            label="Sign up with Google"
            onError={(err) => setError(err)}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="_honey"
              value={honey}
              onChange={(e) => setHoney(e.target.value)}
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
            />

            <Input
              label="Full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
            />

            <Input
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />

            <Input
              label="Phone (optional)"
              type="tel"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ""))
              }
              placeholder="+91 98765 43210"
            />

            <div className="space-y-1.5">
              <Input
                label="Password (min 8 chars)"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                rightIcon={
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    title={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                  >
                    {showPassword ? (
                      <EyeOffIcon size={18} />
                    ) : (
                      <EyeIcon size={18} />
                    )}
                  </button>
                }
              />

              {password && (
                <div className="space-y-1 pt-1">
                  <div className="grid grid-cols-4 gap-1.5 h-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-full rounded-[6px] ${
                          strength >= level
                            ? strength <= 2
                              ? "bg-[#E5605A]"
                              : strength === 3
                                ? "bg-[#E8A03A]"
                                : "bg-[#4CAF7D]"
                            : "bg-[#262626]"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#A09FA8] block">
                    {strength <= 2
                      ? "Weak password"
                      : strength === 3
                        ? "Good password"
                        : "Strong password"}
                  </span>
                </div>
              )}
            </div>

            <Input
              label="Confirm password"
              type={showConfirmPassword ? "text" : "password"}
              required
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Repeat password"
              rightIcon={
                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  title={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  {showConfirmPassword ? (
                    <EyeOffIcon size={18} />
                  ) : (
                    <EyeIcon size={18} />
                  )}
                </button>
              }
            />

            <label className="flex items-start gap-2.5 text-sm text-[#A09FA8] cursor-pointer pt-1">
              <input
                type="checkbox"
                required
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 mt-1 border-[#262626] bg-[#181818] accent-[#E8A03A] shrink-0"
              />
              <span>
                I agree to the{" "}
                <a href="/terms" className="text-[#E8A03A] hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a
                  href="/privacy-policy"
                  className="text-[#E8A03A] hover:underline"
                >
                  Privacy Policy
                </a>
                .
              </span>
            </label>

            <CaptchaField
              captchaId={captchaId}
              captchaCode={captchaCode}
              onCaptchaIdChange={setCaptchaId}
              onCaptchaCodeChange={setCaptchaCode}
              onCaptchaTokenChange={setCaptchaToken}
              resetKey={captchaResetKey}
              idPrefix="register"
            />

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Create account
            </Button>
          </form>

          <div className="text-center pt-4 border-t border-[#262626]">
            <p className="text-sm text-[#A09FA8]">
              Already registered?{" "}
              <a
                href={
                  window.location.search
                    ? `/login${window.location.search}`
                    : "/login"
                }
                className="text-[#E8A03A] font-medium hover:underline"
              >
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

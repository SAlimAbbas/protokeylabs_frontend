import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/Layouts/AppLayout";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { CaptchaField } from "@/components/CaptchaField";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { useAuthStore } from "@/stores/auth";

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaId, setCaptchaId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { loginCustomer } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaCode.trim() && !captchaToken) {
      setError("Please enter the security verification code.");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      await loginCustomer({
        email,
        password,
        captcha_id: captchaId,
        captcha_code: captchaCode.trim(),
        ...(captchaToken ? { captcha_token: captchaToken } : {}),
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
      setCaptchaResetKey((k) => k + 1);
      setError(apiMsg || "Invalid email or password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout currentPath="/login">
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wide">
              Sign in
            </h1>
            <p className="text-base text-[#A09FA8]">
              Sign in to manage orders, saved items, and commissions.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#181818] border border-[#E5605A] rounded-[6px] text-sm text-[#E5605A]">
              {error}
            </div>
          )}

          <GoogleLoginButton onError={(err) => setError(err)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />

            <div className="space-y-2">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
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
              <div className="flex justify-end">
                <a
                  href="/forgot-password"
                  className="text-sm text-[#A09FA8] hover:text-[#E8A03A]"
                >
                  Forgot password?
                </a>
              </div>
            </div>

            <CaptchaField
              captchaId={captchaId}
              captchaCode={captchaCode}
              onCaptchaIdChange={setCaptchaId}
              onCaptchaCodeChange={setCaptchaCode}
              onCaptchaTokenChange={setCaptchaToken}
              resetKey={captchaResetKey}
              idPrefix="login"
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Sign in
            </Button>
          </form>

          <div className="text-center pt-4 border-t border-[#262626]">
            <p className="text-sm text-[#A09FA8]">
              Need an account?{" "}
              <a
                href={
                  window.location.search
                    ? `/register${window.location.search}`
                    : "/register"
                }
                className="text-[#E8A03A] font-medium hover:underline"
              >
                Register
              </a>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

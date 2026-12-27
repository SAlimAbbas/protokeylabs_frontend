import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/Layouts/AppLayout";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { CaptchaField } from "@/components/CaptchaField";
import {
  TurnstileWidget,
  isTurnstileConfigured,
} from "@/components/TurnstileWidget";
import { customerApi } from "@/services/api";

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [honey, setHoney] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [captchaId, setCaptchaId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || honey) return;
    if (isTurnstileConfigured() && !turnstileToken) {
      setError("Please complete the security verification challenge.");
      return;
    }
    if (!captchaCode.trim() && !captchaToken) {
      setError("Please enter the security verification code.");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      const res = await customerApi.forgotPassword({
        email,
        _honey: honey,
        captcha_id: captchaId,
        captcha_code: captchaCode.trim(),
        ...(captchaToken ? { captcha_token: captchaToken } : {}),
        ...(turnstileToken ? { turnstile_token: turnstileToken } : {}),
      });
      if (res.success) {
        setIsSent(true);
        if (res.reset_url) {
          setDevResetUrl(res.reset_url);
        }
      } else {
        setError(res.message || "Could not process password recovery request.");
        setTurnstileToken("");
        setTurnstileResetKey((k) => k + 1);
        setCaptchaResetKey((k) => k + 1);
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setError(apiMsg || "Failed to send recovery instructions.");
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout currentPath="/forgot-password">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
              Reset password
            </h1>
            <p className="text-base text-[#A09FA8]">
              Enter your email address to receive password reset instructions.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#181818] border border-[#E5605A] rounded-[6px] text-sm text-[#E5605A]">
              {error}
            </div>
          )}

          {isSent ? (
            <div className="space-y-4 py-2">
              <p className="text-base text-[#F4F2EE] leading-relaxed">
                Recovery instructions have been sent to{" "}
                <span className="font-medium text-[#E8A03A]">{email}</span>.
              </p>

              {devResetUrl && (
                <div className="p-3 rounded-[6px] bg-[#181818] border border-[#262626] text-xs space-y-1.5 font-mono">
                  <span className="text-[#E8A03A] font-semibold block">
                    Reset link preview:
                  </span>
                  <a
                    href={devResetUrl}
                    className="text-[#F4F2EE] hover:text-[#E8A03A] break-all underline block"
                  >
                    Set new password
                  </a>
                </div>
              )}

              <Button
                variant="ghost"
                size="md"
                onClick={() => navigate("/login")}
              >
                Back to sign in
              </Button>
            </div>
          ) : (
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
                label="Email address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />

              <CaptchaField
                captchaId={captchaId}
                captchaCode={captchaCode}
                onCaptchaIdChange={setCaptchaId}
                onCaptchaCodeChange={setCaptchaCode}
                onCaptchaTokenChange={setCaptchaToken}
                resetKey={captchaResetKey}
                idPrefix="forgot"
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
                Send reset link
              </Button>

              <div className="text-center pt-2">
                <a
                  href="/login"
                  className="text-sm text-[#A09FA8] hover:text-[#E8A03A]"
                >
                  Back to sign in
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

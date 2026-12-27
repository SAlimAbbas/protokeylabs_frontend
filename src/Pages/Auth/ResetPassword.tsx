import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/Layouts/AppLayout";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { customerApi } from "@/services/api";

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
    setEmail(params.get("email") || "");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !email) {
      setError("Invalid reset link. Missing token or email parameter.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await customerApi.resetPassword({
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setError(
          res.message || "Could not reset password. The link may have expired.",
        );
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setError(apiMsg || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout currentPath="/reset-password">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
              New password
            </h1>
            <p className="text-base text-[#A09FA8]">
              Choose a new password for your account.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#181818] border border-[#E5605A] rounded-[6px] text-sm text-[#E5605A]">
              {error}
            </div>
          )}

          {isSuccess ? (
            <div className="space-y-4 py-4">
              <h3 className="text-lg font-semibold text-[#4CAF7D]">
                Password updated
              </h3>
              <p className="text-base text-[#A09FA8]">
                Redirecting to sign in...
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate("/login")}
              >
                Sign in
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New password (min 8 chars)"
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

              <Input
                label="Confirm new password"
                type={showPassword ? "text" : "password"}
                required
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="Repeat password"
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isLoading}
              >
                Update password
              </Button>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

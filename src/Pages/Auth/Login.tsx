import React, { useState } from "react";
import { AppLayout } from "@/Layouts/AppLayout";
import { Button } from "@/Components/Button";
import { Input } from "@/Components/Input";
import { GoogleLoginButton } from "@/Components/GoogleLoginButton";
import { Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/stores/auth";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { loginCustomer } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await loginCustomer({ email, password });
      const urlParams = new URLSearchParams(window.location.search);
      const redirectUrl = urlParams.get("redirect") || "/account/orders";
      window.location.href = redirectUrl;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout currentPath="/login">
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          {/* Logo & Header */}
          <div className="text-center space-y-2">
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
              WELCOME BACK
            </h1>
            <p className="text-xs text-[#8A8794]">
              Sign in to manage orders, saved wishlists, and commissions.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#C94040]/15 border border-[#C94040]/30 rounded-xl text-xs text-[#FF7A7A]">
              {error}
            </div>
          )}

          {/* Continue with Google */}
          <GoogleLoginButton onError={(err) => setError(err)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="collector@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div className="space-y-1">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                }
              />
              <div className="flex justify-end">
                <a
                  href="/forgot-password"
                  className="text-[11px] text-[#8A8794] hover:text-[#E8A03A] transition-colors"
                >
                  Forgot Password?
                </a>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full text-sm py-3.5 mt-2 shadow-[0_0_20px_rgba(232,160,58,0.3)]"
              isLoading={isLoading}
            >
              Sign In <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Bottom Register Link */}
          <div className="text-center pt-2 border-t border-[#2A2A34]/50">
            <p className="text-xs text-[#8A8794]">
              New to ProtoKeyLabs?{" "}
              <a
                href={
                  window.location.search
                    ? `/register${window.location.search}`
                    : "/register"
                }
                className="text-[#E8A03A] font-semibold hover:underline"
              >
                Create an account
              </a>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

import React, { useState } from "react";
import { useAuthStore } from "@/stores/auth";
import { EyeIcon, EyeOffIcon } from "@/components/icons";

interface AdminLoginProps {
  onNavigate: (path: string) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onNavigate }) => {
  const { loginAdmin, verifyAdminMfa, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (mfaToken) {
        await verifyAdminMfa({
          mfa_token: mfaToken,
          code: mfaCode,
          remember: rememberDevice,
          remember_device: rememberDevice,
        });
        onNavigate("/admin");
        return;
      }
      const result = await loginAdmin({
        email,
        password,
        remember: rememberDevice,
        remember_device: rememberDevice,
      });
      if (result?.mfa_required && result.mfa_token) {
        setMfaToken(result.mfa_token);
        return;
      }
      onNavigate("/admin");
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setError(apiMsg || "Invalid administrator credentials.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
            Admin sign in
          </h1>
          <p className="text-sm text-[#A09FA8]">
            ProtoKeyLabs operations console
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-[#E5605A] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!mfaToken ? (
            <>
              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1.5">
                  Admin email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-base text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  placeholder="admin@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1.5">
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 pr-11 py-2.5 text-base text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    title={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                  >
                    {showPassword ? (
                      <EyeOffIcon size={18} />
                    ) : (
                      <EyeIcon size={18} />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-[#A09FA8] mb-1.5">
                Authenticator or recovery code
              </label>
              <input
                type="text"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                required
                autoComplete="one-time-code"
                autoFocus
                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-base font-mono tracking-widest text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                placeholder="123456"
              />
              <button
                type="button"
                onClick={() => {
                  setMfaToken(null);
                  setMfaCode("");
                  setError("");
                }}
                className="mt-2 text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                Use another account
              </button>
            </div>
          )}

          <label className="flex items-start gap-2.5 text-sm text-[#A09FA8] cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="mt-0.5 accent-[#E8A03A] cursor-pointer"
            />
            <span>
              Keep me signed in & remember this device for 30 days (skip authenticator prompt on this browser)
            </span>
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-base cursor-pointer disabled:opacity-50"
          >
            {isLoading
              ? "Signing in..."
              : mfaToken
                ? "Verify code & sign in"
                : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
};

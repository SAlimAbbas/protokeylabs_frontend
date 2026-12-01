import React, { useState, useEffect } from "react";
import {
  Save,
  Check,
  ShieldCheck,
  Truck,
  DollarSign,
  Globe,
} from "lucide-react";
import { adminApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth";

interface IntegrationsStatus {
  razorpay_configured?: boolean;
  razorpay_online_enabled?: boolean;
  razorpay_currency?: string;
  cloudinary_configured?: boolean;
  google_configured?: boolean;
}

export const AdminSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [settings, setSettings] = useState<{
    store_name: string;
    store_tagline: string;
    support_email: string;
    studio_origin: string;
    free_shipping_threshold: number;
    shipping_fee_standard: number;
    shipping_fee_express: number;
    cod_enabled: boolean;
    cod_charge: number;
    instagram_url: string;
    etsy_url: string;
    integrations?: IntegrationsStatus;
  }>({
    store_name: "ProtoKeyLabs",
    store_tagline: "",
    support_email: "",
    studio_origin: "",
    free_shipping_threshold: 75.0,
    shipping_fee_standard: 9.99,
    shipping_fee_express: 24.99,
    cod_enabled: true,
    cod_charge: 2.0,
    instagram_url: "",
    etsy_url: "",
    integrations: {},
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const { admin, fetchAdmin } = useAuthStore();
  const [mfaSetupPassword, setMfaSetupPassword] = useState("");
  const [mfaSetupCurrentCode, setMfaSetupCurrentCode] = useState("");
  const [mfaSetupData, setMfaSetupData] = useState<{ secret: string; otpauth_uri: string } | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState("");
  const [mfaRecoveryCodes, setMfaRecoveryCodes] = useState<string[]>([]);
  const [mfaDisablePassword, setMfaDisablePassword] = useState("");
  const [mfaDisableCode, setMfaDisableCode] = useState("");
  const [mfaWorking, setMfaWorking] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((res) => {
        if (res.settings) setSettings(res.settings);
      })
      .catch(() => setErrMsg("Failed to load settings."));
  }, []);

  const handleStartMfaSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaSetupPassword) return;
    setErrMsg("");
    setMfaWorking(true);
    try {
      const res = await adminApi.mfaSetup({
        current_password: mfaSetupPassword,
        ...(admin?.mfa_enabled ? { current_code: mfaSetupCurrentCode.trim() } : {}),
      });
      setMfaSetupData({ secret: res.secret, otpauth_uri: res.otpauth_uri });
    } catch (err: any) {
      setErrMsg(err?.response?.data?.message || "Could not initialize MFA setup.");
    } finally {
      setMfaWorking(false);
    }
  };

  const handleEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaVerifyCode.trim() || !mfaSetupPassword) return;
    setErrMsg("");
    setMfaWorking(true);
    try {
      const res = await adminApi.mfaEnable({
        code: mfaVerifyCode.trim(),
        current_password: mfaSetupPassword,
      });
      setMfaRecoveryCodes(res.recovery_codes || []);
      setMfaSetupData(null);
      setMfaVerifyCode("");
      setMfaSetupPassword("");
      setMfaSetupCurrentCode("");
      await fetchAdmin();
      setMsg("Authenticator MFA enabled! Save your recovery codes securely.");
    } catch (err: any) {
      setErrMsg(err?.response?.data?.message || "Invalid verification code.");
    } finally {
      setMfaWorking(false);
    }
  };

  const handleDisableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaDisablePassword || !mfaDisableCode.trim()) return;
    setErrMsg("");
    setMfaWorking(true);
    try {
      await adminApi.mfaDisable({ password: mfaDisablePassword, code: mfaDisableCode.trim() });
      setMfaDisablePassword("");
      setMfaDisableCode("");
      setMfaRecoveryCodes([]);
      setMfaSetupData(null);
      await fetchAdmin();
      setMsg("Authenticator MFA disabled.");
    } catch (err: any) {
      setErrMsg(err?.response?.data?.message || "Could not disable MFA.");
    } finally {
      setMfaWorking(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrMsg("");
    try {
      const { integrations: _ignored, ...payload } = settings;
      await adminApi.updateSettings(payload);
      setMsg("Settings saved successfully.");
      setTimeout(() => setMsg(""), 4000);
    } catch {
      setErrMsg("Error saving settings. Check all values (URLs must start with https://).");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">
          Settings
        </h1>
        <p className="text-xs font-mono text-[#8A8A9A] mt-1">
          STORE PROFILE, SHIPPING, COD & INTEGRATIONS STATUS
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 text-[#4CAF7D] text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {errMsg && (
        <div className="p-3.5 rounded-xl bg-[#C94040]/15 border border-[#C94040]/30 text-[#FF7A7A] text-xs font-mono">
          {errMsg}
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-[#2A2A35] pb-2 text-xs font-mono overflow-x-auto scrollbar-none">
        {[
          { id: "profile", label: "Store Identity", icon: Globe },
          { id: "shipping", label: "Shipping Fees", icon: Truck },
          { id: "payments", label: "Payments & COD", icon: DollarSign },
          { id: "social", label: "Social & Environment", icon: ShieldCheck },
          { id: "security", label: "Admin MFA", icon: ShieldCheck },
        ].map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#E8A03A] text-[#0E0E12] font-semibold"
                : "text-[#8A8A9A] hover:text-white hover:bg-[#16161C]"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab !== "security" ? (
      <form
        onSubmit={handleSave}
        className="bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 space-y-4 text-xs"
      >
        {activeTab === "profile" && (
          <div className="space-y-4">
            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Store Name</label>
              <input
                type="text"
                required
                value={settings.store_name}
                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Tagline</label>
              <input
                type="text"
                value={settings.store_tagline}
                onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Support Email</label>
                <input
                  type="email"
                  required
                  value={settings.support_email}
                  onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Studio Origin</label>
                <input
                  type="text"
                  value={settings.studio_origin}
                  onChange={(e) => setSettings({ ...settings, studio_origin: e.target.value })}
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Free Shipping Min</label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.free_shipping_threshold}
                onChange={(e) => setSettings({ ...settings, free_shipping_threshold: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Standard Shipping Fee</label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shipping_fee_standard}
                onChange={(e) => setSettings({ ...settings, shipping_fee_standard: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Express Shipping Fee</label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shipping_fee_express}
                onChange={(e) => setSettings({ ...settings, shipping_fee_express: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>
          </div>
        )}

        {activeTab === "payments" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#1E1E26]">
              <input
                type="checkbox"
                id="cod_enabled"
                checked={settings.cod_enabled}
                onChange={(e) => setSettings({ ...settings, cod_enabled: e.target.checked })}
                className="rounded accent-[#E8A03A]"
              />
              <label htmlFor="cod_enabled" className="text-white font-mono cursor-pointer">
                Enable Cash on Delivery (COD) Checkout Option
              </label>
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">COD Handling Fee</label>
              <input
                type="number"
                step="0.01"
                value={settings.cod_charge}
                onChange={(e) => setSettings({ ...settings, cod_charge: parseFloat(e.target.value) || 0 })}
                className="w-full max-w-xs bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#121218] border border-[#2A2A35] font-mono text-[11px] space-y-2 text-[#8A8A9A]">
              <p className="text-white font-semibold uppercase">Server Environment Integrations (Read-Only)</p>
              <p>Razorpay Keys: {settings.integrations?.razorpay_configured ? 'Configured (.env)' : 'Not configured'}</p>
              <p>Online Payment Status: {settings.integrations?.razorpay_online_enabled ? `Enabled (${settings.integrations?.razorpay_currency})` : 'Disabled (COD only until currency is finalized)'}</p>
            </div>
          </div>
        )}

        {activeTab === "social" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={settings.instagram_url || ""}
                  onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Etsy URL</label>
                <input
                  type="url"
                  value={settings.etsy_url || ""}
                  onChange={(e) => setSettings({ ...settings, etsy_url: e.target.value })}
                  placeholder="https://etsy.com/shop/..."
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#121218] border border-[#2A2A35] font-mono text-[11px] space-y-1 text-[#8A8A9A]">
              <p className="text-white font-semibold uppercase">API Credentials (Managed via .env only)</p>
              <p>Cloudinary: {settings.integrations?.cloudinary_configured ? 'Configured' : 'Not configured'}</p>
              <p>Google OAuth: {settings.integrations?.google_configured ? 'Configured' : 'Not configured'}</p>
            </div>
          </div>
        )}

          <div className="pt-4 border-t border-[#2A2A35] flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold text-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </button>
          </div>
      </form>
      ) : (
        <div className="bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 space-y-5 text-xs">
          <div className="p-4 rounded-xl bg-[#121218] border border-[#2A2A35] space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Administrator TOTP Two-Factor Authentication</h3>
                <p className="text-[11px] text-[#8A8A9A] mt-0.5">
                  Protect admin sign-in with an authenticator app (RFC 6238 6-digit codes) and single-use recovery codes.
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase font-bold ${
                  admin?.mfa_enabled
                    ? "bg-[#4CAF7D]/15 text-[#4CAF7D]"
                    : "bg-[#E8A03A]/15 text-[#E8A03A]"
                }`}
              >
                {admin?.mfa_enabled ? "Enabled" : "Not Enabled"}
              </span>
            </div>
          </div>

          {mfaRecoveryCodes.length > 0 && (
            <div className="p-4 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/40 space-y-2">
              <p className="font-mono text-[#E8A03A] font-bold uppercase">
                One-Time Recovery Codes (Store Safely Now)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs text-white">
                {mfaRecoveryCodes.map((code) => (
                  <div key={code} className="bg-[#0E0E12] px-2.5 py-1.5 rounded border border-[#2A2A35] text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!mfaSetupData ? (
            <form onSubmit={handleStartMfaSetup} className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] space-y-3 max-w-md">
              <p className="text-white font-semibold">
                {admin?.mfa_enabled
                  ? "Replace Authenticator Key (requires current password + existing MFA/recovery code)"
                  : "Set Up Authenticator App (requires current password)"}
              </p>
              <input
                type="password"
                required
                value={mfaSetupPassword}
                onChange={(e) => setMfaSetupPassword(e.target.value)}
                placeholder="Current administrator password"
                className="w-full bg-[#0E0E12] border border-[#2A2A35] rounded-xl px-3 py-2 text-white"
              />
              {admin?.mfa_enabled && (
                <input
                  type="text"
                  required
                  value={mfaSetupCurrentCode}
                  onChange={(e) => setMfaSetupCurrentCode(e.target.value)}
                  placeholder="Current 6-digit MFA code or recovery code"
                  className="w-full bg-[#0E0E12] border border-[#2A2A35] rounded-xl px-3 py-2 text-white font-mono"
                />
              )}
              <button
                type="submit"
                disabled={mfaWorking}
                className="px-4 py-2.5 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold cursor-pointer disabled:opacity-50"
              >
                {mfaWorking
                  ? "Verifying..."
                  : admin?.mfa_enabled
                    ? "Replace Authenticator Key"
                    : "Set Up Authenticator App"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleEnableMfa} className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] space-y-3">
              <p className="text-white font-semibold">1. Add this setup key to your authenticator app:</p>
              <div className="p-3 rounded-lg bg-[#0E0E12] border border-[#2A2A35] font-mono text-[#E8A03A] break-all select-all">
                {mfaSetupData.secret}
              </div>
              <p className="text-[11px] text-[#8A8A9A] break-all">URI: {mfaSetupData.otpauth_uri}</p>
              <p className="text-white font-semibold pt-2">2. Enter the 6-digit code to activate:</p>
              <div className="flex gap-2 max-w-xs">
                <input
                  type="text"
                  required
                  value={mfaVerifyCode}
                  onChange={(e) => setMfaVerifyCode(e.target.value)}
                  placeholder="123456"
                  className="flex-1 bg-[#0E0E12] border border-[#2A2A35] rounded-xl px-3 py-2 text-white font-mono"
                />
                <button
                  type="submit"
                  disabled={mfaWorking}
                  className="px-4 py-2 rounded-xl bg-[#4CAF7D] text-[#0E0E12] font-semibold cursor-pointer disabled:opacity-50"
                >
                  Verify & Enable
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMfaSetupData(null);
                  setMfaVerifyCode("");
                }}
                className="text-[11px] font-mono text-[#8A8A9A] hover:text-white cursor-pointer"
              >
                Cancel MFA Setup
              </button>
            </form>
          )}

          {admin?.mfa_enabled && (
            <form onSubmit={handleDisableMfa} className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] space-y-3 max-w-md">
              <p className="text-white font-semibold">Disable MFA (requires password + valid TOTP or recovery code)</p>
              <input
                type="password"
                required
                value={mfaDisablePassword}
                onChange={(e) => setMfaDisablePassword(e.target.value)}
                placeholder="Current administrator password"
                className="w-full bg-[#0E0E12] border border-[#2A2A35] rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                required
                value={mfaDisableCode}
                onChange={(e) => setMfaDisableCode(e.target.value)}
                placeholder="6-digit code or recovery code"
                className="w-full bg-[#0E0E12] border border-[#2A2A35] rounded-xl px-3 py-2 text-white font-mono"
              />
              <button
                type="submit"
                disabled={mfaWorking}
                className="px-4 py-2 rounded-xl bg-[#C94040] text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                Disable MFA
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

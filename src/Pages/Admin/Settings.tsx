import React, { useState, useEffect } from "react";
import { adminApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth";
import { RichTextEditor } from "@/components/ui/RichTextEditor";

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
    materials_and_finish: string;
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
    materials_and_finish: "",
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
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(apiMsg || "Could not initialize MFA setup.");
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
      setMsg("Authenticator MFA enabled. Save your recovery codes securely.");
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(apiMsg || "Invalid verification code.");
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
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(apiMsg || "Could not disable MFA.");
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
      setMsg("Settings saved.");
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
        <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
          Settings
        </h1>
        <p className="text-sm text-[#A09FA8] mt-1">
          Store profile, shipping, COD, integrations, and admin MFA
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      {errMsg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-[#E5605A] text-sm">
          {errMsg}
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-[#262626] pb-3 text-sm overflow-x-auto">
        {[
          { id: "profile", label: "Store identity" },
          { id: "shipping", label: "Shipping fees" },
          { id: "payments", label: "Payments & COD" },
          { id: "social", label: "Social & integrations" },
          { id: "security", label: "Admin MFA" },
        ].map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-[6px] shrink-0 cursor-pointer border ${
              activeTab === tab.id
                ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                : "bg-[#121212] text-[#A09FA8] border-[#262626] hover:text-[#F4F2EE]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab !== "security" ? (
        <form
          onSubmit={handleSave}
          className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4 text-sm"
        >
          {activeTab === "profile" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">Store name</label>
                <input
                  type="text"
                  required
                  value={settings.store_name}
                  onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">Tagline</label>
                <input
                  type="text"
                  value={settings.store_tagline}
                  onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-[#A09FA8] mb-1">Support email</label>
                  <input
                    type="email"
                    required
                    value={settings.support_email}
                    onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#A09FA8] mb-1">Studio origin</label>
                  <input
                    type="text"
                    value={settings.studio_origin}
                    onChange={(e) => setSettings({ ...settings, studio_origin: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">
                  Product page Materials &amp; finish (default for catalog)
                </label>
                <RichTextEditor
                  value={settings.materials_and_finish}
                  onChange={(html) => setSettings({ ...settings, materials_and_finish: html })}
                  placeholder="Default Materials and finish details displayed on product pages..."
                  minHeight={130}
                />
              </div>
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#A09FA8]">
                Fallback shipping amounts (in <span className="font-mono text-[#F4F2EE]">USD</span>) used only if unlisted countries are allowed. Manage per-country zones under Shipping in the sidebar.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">Free shipping minimum (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={settings.free_shipping_threshold}
                  onChange={(e) =>
                    setSettings({ ...settings, free_shipping_threshold: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">Standard shipping fee (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={settings.shipping_fee_standard}
                  onChange={(e) =>
                    setSettings({ ...settings, shipping_fee_standard: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">Express shipping fee (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={settings.shipping_fee_express}
                  onChange={(e) =>
                    setSettings({ ...settings, shipping_fee_express: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-[6px] bg-[#181818] border border-[#262626]">
                <input
                  type="checkbox"
                  id="cod_enabled"
                  checked={settings.cod_enabled}
                  onChange={(e) => setSettings({ ...settings, cod_enabled: e.target.checked })}
                  className="accent-[#E8A03A]"
                />
                <label htmlFor="cod_enabled" className="text-[#F4F2EE] cursor-pointer">
                  Enable Cash on Delivery (COD) checkout option
                </label>
              </div>

              <div>
                <label className="block text-sm text-[#A09FA8] mb-1">COD handling fee (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.cod_charge}
                  onChange={(e) => setSettings({ ...settings, cod_charge: parseFloat(e.target.value) || 0 })}
                  className="w-full max-w-xs bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] font-mono text-xs space-y-2 text-[#A09FA8]">
                <p className="text-[#F4F2EE] font-semibold">Server environment integrations (read-only)</p>
                <p>Razorpay keys: {settings.integrations?.razorpay_configured ? "Configured (.env)" : "Not configured"}</p>
                <p>
                  Online payment status:{" "}
                  {settings.integrations?.razorpay_online_enabled
                    ? `Enabled (${settings.integrations?.razorpay_currency})`
                    : "Disabled (COD only until currency is finalized)"}
                </p>
              </div>
            </div>
          )}

          {activeTab === "social" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-[#A09FA8] mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={settings.instagram_url || ""}
                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                    placeholder="https://instagram.com/..."
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#A09FA8] mb-1">Etsy URL</label>
                  <input
                    type="url"
                    value={settings.etsy_url || ""}
                    onChange={(e) => setSettings({ ...settings, etsy_url: e.target.value })}
                    placeholder="https://etsy.com/shop/..."
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] font-mono text-xs space-y-1 text-[#A09FA8]">
                <p className="text-[#F4F2EE] font-semibold">API credentials (managed via .env only)</p>
                <p>Cloudinary: {settings.integrations?.cloudinary_configured ? "Configured" : "Not configured"}</p>
                <p>Google OAuth: {settings.integrations?.google_configured ? "Configured" : "Not configured"}</p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#262626] flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save settings"}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-5 text-sm">
          <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#F4F2EE]">
                Administrator TOTP two-factor authentication
              </h2>
              <p className="text-xs text-[#A09FA8] mt-1">
                Protect admin sign-in with an authenticator app (RFC 6238 6-digit codes) and single-use recovery codes.
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-[6px] font-mono text-xs border shrink-0 bg-[#121212] ${
                admin?.mfa_enabled
                  ? "border-[#4CAF7D] text-[#4CAF7D]"
                  : "border-[#E8A03A] text-[#E8A03A]"
              }`}
            >
              {admin?.mfa_enabled ? "Enabled" : "Not enabled"}
            </span>
          </div>

          {mfaRecoveryCodes.length > 0 && (
            <div className="p-4 rounded-[6px] bg-[#181818] border border-[#E8A03A] space-y-2">
              <p className="font-mono text-sm text-[#E8A03A] font-semibold">
                One-time recovery codes (save these now)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs text-[#F4F2EE]">
                {mfaRecoveryCodes.map((code) => (
                  <div key={code} className="bg-[#0A0A0A] px-2.5 py-1.5 rounded-[6px] border border-[#262626] text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!mfaSetupData ? (
            <form onSubmit={handleStartMfaSetup} className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3 max-w-md">
              <p className="text-[#F4F2EE] font-medium">
                {admin?.mfa_enabled
                  ? "Replace authenticator key (requires current password and existing MFA or recovery code)"
                  : "Set up authenticator app (requires current password)"}
              </p>
              <input
                type="password"
                required
                value={mfaSetupPassword}
                onChange={(e) => setMfaSetupPassword(e.target.value)}
                placeholder="Current administrator password"
                className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
              />
              {admin?.mfa_enabled && (
                <input
                  type="text"
                  required
                  value={mfaSetupCurrentCode}
                  onChange={(e) => setMfaSetupCurrentCode(e.target.value)}
                  placeholder="Current 6-digit MFA code or recovery code"
                  className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              )}
              <button
                type="submit"
                disabled={mfaWorking}
                className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
              >
                {mfaWorking
                  ? "Verifying..."
                  : admin?.mfa_enabled
                    ? "Replace authenticator key"
                    : "Set up authenticator"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleEnableMfa} className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
              <p className="text-[#F4F2EE] font-medium">1. Add this setup key to your authenticator app:</p>
              <div className="p-3 rounded-[6px] bg-[#0A0A0A] border border-[#262626] font-mono text-[#E8A03A] break-all select-all">
                {mfaSetupData.secret}
              </div>
              <p className="text-xs font-mono text-[#A09FA8] break-all">URI: {mfaSetupData.otpauth_uri}</p>
              <p className="text-[#F4F2EE] font-medium pt-2">2. Enter the 6-digit code to activate:</p>
              <div className="flex gap-2 max-w-xs">
                <input
                  type="text"
                  required
                  value={mfaVerifyCode}
                  onChange={(e) => setMfaVerifyCode(e.target.value)}
                  placeholder="123456"
                  className="flex-1 bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono focus:outline-none focus:border-[#E8A03A]"
                />
                <button
                  type="submit"
                  disabled={mfaWorking}
                  className="px-4 py-2 rounded-[6px] bg-[#4CAF7D] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
                >
                  Verify & enable
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMfaSetupData(null);
                  setMfaVerifyCode("");
                }}
                className="text-xs font-mono text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                Cancel setup
              </button>
            </form>
          )}

          {admin?.mfa_enabled && (
            <form onSubmit={handleDisableMfa} className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3 max-w-md">
              <p className="text-[#F4F2EE] font-medium">
                Disable MFA (requires password and valid TOTP or recovery code)
              </p>
              <input
                type="password"
                required
                value={mfaDisablePassword}
                onChange={(e) => setMfaDisablePassword(e.target.value)}
                placeholder="Current administrator password"
                className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
              />
              <input
                type="text"
                required
                value={mfaDisableCode}
                onChange={(e) => setMfaDisableCode(e.target.value)}
                placeholder="6-digit code or recovery code"
                className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono focus:outline-none focus:border-[#E8A03A]"
              />
              <button
                type="submit"
                disabled={mfaWorking}
                className="px-4 py-2 rounded-[6px] bg-[#E5605A] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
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

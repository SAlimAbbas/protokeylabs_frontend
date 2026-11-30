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

  useEffect(() => {
    adminApi
      .getSettings()
      .then((res) => {
        if (res.settings) setSettings(res.settings);
      })
      .catch(() => setErrMsg("Failed to load settings."));
  }, []);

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
    </div>
  );
};

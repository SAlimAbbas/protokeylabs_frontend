import React, { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Save,
  Check,
  ShieldCheck,
  Truck,
  DollarSign,
  Globe,
  UploadCloud,
  Key,
  Eye,
  EyeOff,
} from "lucide-react";
import { adminApi } from "@/services/api";

export const AdminSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState("cloudinary");
  const [showSecret, setShowSecret] = useState(false);
  const [settings, setSettings] = useState<any>({
    store_name: "ProtoKeyLabs",
    store_tagline:
      "Handcrafted 3D Printed & Hand-Painted Anime Collectible Figures",
    support_email: "orders@protokeylab.com",
    studio_origin: "Kanpur, Uttar Pradesh, India",
    free_shipping_threshold: 75.0,
    shipping_fee_standard: 9.99,
    shipping_fee_express: 24.99,
    cod_enabled: true,
    cod_charge: 2.0,
    razorpay_key_id: "rzp_test_sampleKey123",
    cloudinary_cloud_name: "",
    cloudinary_api_key: "",
    cloudinary_api_secret: "",
    cloudinary_upload_preset: "",
    google_client_id: "",
    google_client_secret: "",
    instagram_url: "https://instagram.com/protokeylabs",
    etsy_url: "https://etsy.com/shop/ProtoKeyLabs",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getSettings();
      if (res.settings) setSettings(res.settings);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings(settings);
      setMsg("Studio configuration and Cloudinary keys saved successfully!");
      setTimeout(() => setMsg(""), 4000);
    } catch (e) {
      alert("Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">
          Studio Settings
        </h1>
        <p className="text-xs font-mono text-[#8A8A9A] mt-1">
          CLOUDINARY MEDIA KEYS, COMMERCE, SHIPPING & GATEWAYS
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#2A2A35] pb-2 text-xs font-mono overflow-x-auto scrollbar-none">
        {[
          {
            id: "cloudinary",
            label: "Cloudinary Media Keys",
            icon: UploadCloud,
          },
          { id: "google", label: "Google OAuth Login", icon: Key },
          { id: "profile", label: "Store Identity", icon: Globe },
          { id: "shipping", label: "Shipping & Air Fees", icon: Truck },
          { id: "payments", label: "Razorpay & COD", icon: DollarSign },
          { id: "social", label: "Social Channels", icon: ShieldCheck },
        ].map((tab) => (
          <button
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
        {activeTab === "cloudinary" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 text-[#E8A03A] text-xs font-mono leading-relaxed">
              <span className="font-bold block mb-1">
                ⚡ Cloudinary Media Storage Integration
              </span>
              Enter your Cloudinary credentials below or via `.env`. Once saved,
              all high-res figure photography, 360 turnaround reels, and teaser
              videos uploaded from the Admin Figure Manager will automatically
              host on your Cloudinary account.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Cloud Name (CLOUDINARY_CLOUD_NAME)
                </label>
                <input
                  type="text"
                  placeholder="e.g. protokeylabs"
                  value={settings.cloudinary_cloud_name || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      cloudinary_cloud_name: e.target.value,
                    })
                  }
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  API Key (CLOUDINARY_API_KEY)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 123456789012345"
                  value={settings.cloudinary_api_key || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      cloudinary_api_key: e.target.value,
                    })
                  }
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  API Secret (CLOUDINARY_API_SECRET)
                </label>
                <div className="relative">
                  <input
                    type={showSecret ? "text" : "password"}
                    placeholder="Enter your Cloudinary API Secret"
                    value={settings.cloudinary_api_secret || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        cloudinary_api_secret: e.target.value,
                      })
                    }
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl pl-3.5 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8A9A] hover:text-white cursor-pointer"
                  >
                    {showSecret ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Upload Preset (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. pkl_unsigned_preset"
                  value={settings.cloudinary_upload_preset || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      cloudinary_upload_preset: e.target.value,
                    })
                  }
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "google" && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#4285F4]/10 border border-[#4285F4]/30 text-[#4285F4] text-xs font-mono leading-relaxed">
              <span className="font-bold block mb-1">
                Google OAuth 2.0 Single Sign-On
              </span>
              Enable collectors to seamlessly sign in or create accounts using
              their Google profile with one click. Once configured, user profile
              names, verified emails, and avatars will synchronize
              automatically.
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Google Client ID (GOOGLE_CLIENT_ID)
                </label>
                <input
                  type="text"
                  value={settings.google_client_id || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      google_client_id: e.target.value,
                    })
                  }
                  placeholder="e.g. 1234567890-abcdefg123456.apps.googleusercontent.com"
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-mono uppercase text-[#8A8A9A]">
                    Google Client Secret (GOOGLE_CLIENT_SECRET)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="text-[11px] font-mono text-[#E8A03A] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {showSecret ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showSecret ? "Hide" : "Show Secret"}</span>
                  </button>
                </div>
                <input
                  type={showSecret ? "text" : "password"}
                  value={settings.google_client_secret || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      google_client_secret: e.target.value,
                    })
                  }
                  placeholder="GOCSPX-..."
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
            </div>

            {/* Google Cloud Console Setup Guidance */}
            <div className="p-4 rounded-xl bg-[#121218] border border-[#22222E] space-y-3 font-mono text-[11px]">
              <span className="text-[#F4F2EE] font-semibold block uppercase tracking-wider">
                Google Cloud Console Credentials Setup
              </span>
              <div className="space-y-2 text-[#8A8A9A]">
                <div>
                  <span className="text-[#C4C0D0] block">
                    1. Authorized JavaScript Origins:
                  </span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <code className="bg-[#1C1C26] px-2 py-0.5 rounded text-[#E8A03A] border border-[#2A2A38]">
                      http://localhost:3000
                    </code>
                    <code className="bg-[#1C1C26] px-2 py-0.5 rounded text-[#E8A03A] border border-[#2A2A38]">
                      http://localhost:8000
                    </code>
                  </div>
                </div>

                <div>
                  <span className="text-[#C4C0D0] block">
                    2. Authorized Redirect URIs:
                  </span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <code className="bg-[#1C1C26] px-2 py-0.5 rounded text-[#4CAF7D] border border-[#2A2A38]">
                      http://localhost:8000/api/auth/google/callback
                    </code>
                    <code className="bg-[#1C1C26] px-2 py-0.5 rounded text-[#4CAF7D] border border-[#2A2A38]">
                      http://localhost:3000/auth/callback
                    </code>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-[#6A6776]">
                Note: In development, you can also use our instant 1-Click Demo
                Google Collector login to test your full store and order
                pipeline without delay.
              </p>
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-4">
            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Studio Brand Name
              </label>
              <input
                type="text"
                required
                value={settings.store_name}
                onChange={(e) =>
                  setSettings({ ...settings, store_name: e.target.value })
                }
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Brand Tagline
              </label>
              <input
                type="text"
                value={settings.store_tagline}
                onChange={(e) =>
                  setSettings({ ...settings, store_tagline: e.target.value })
                }
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Official Support Email
                </label>
                <input
                  type="email"
                  required
                  value={settings.support_email}
                  onChange={(e) =>
                    setSettings({ ...settings, support_email: e.target.value })
                  }
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Studio Workshop Origin
                </label>
                <input
                  type="text"
                  value={settings.studio_origin}
                  onChange={(e) =>
                    setSettings({ ...settings, studio_origin: e.target.value })
                  }
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Free Shipping Min ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.free_shipping_threshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    free_shipping_threshold: parseFloat(e.target.value),
                  })
                }
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Standard Air Fee ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shipping_fee_standard}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping_fee_standard: parseFloat(e.target.value),
                  })
                }
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Express Priority Fee ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shipping_fee_express}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping_fee_express: parseFloat(e.target.value),
                  })
                }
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
                onChange={(e) =>
                  setSettings({ ...settings, cod_enabled: e.target.checked })
                }
                className="rounded accent-[#E8A03A]"
              />
              <label
                htmlFor="cod_enabled"
                className="text-white font-mono cursor-pointer"
              >
                Enable Cash on Delivery (COD) Checkout Option
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  COD Handling Fee ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.cod_charge}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      cod_charge: parseFloat(e.target.value),
                    })
                  }
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Razorpay Key ID
                </label>
                <input
                  type="text"
                  value={settings.razorpay_key_id}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      razorpay_key_id: e.target.value,
                    })
                  }
                  placeholder="rzp_test_..."
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                  Razorpay Key Secret
                </label>
                <input
                  type="password"
                  value={settings.razorpay_key_secret || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      razorpay_key_secret: e.target.value,
                    })
                  }
                  placeholder="Razorpay Key Secret"
                  className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-[#E8A03A]"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "social" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Instagram Studio URL
              </label>
              <input
                type="url"
                value={settings.instagram_url}
                onChange={(e) =>
                  setSettings({ ...settings, instagram_url: e.target.value })
                }
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>

            <div>
              <label className="block font-mono uppercase text-[#8A8A9A] mb-1">
                Etsy Shop URL
              </label>
              <input
                type="url"
                value={settings.etsy_url}
                onChange={(e) =>
                  setSettings({ ...settings, etsy_url: e.target.value })
                }
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
              />
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#2A2A35] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all shadow-md shadow-[#E8A03A]/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

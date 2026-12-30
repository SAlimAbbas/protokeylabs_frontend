import React, { useState, useEffect, useRef } from "react";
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
    watermark_enabled: boolean;
    watermark_logo_public_id: string;
    watermark_logo_url: string;
    watermark_opacity: number;
    watermark_position: string;
    watermark_scale_pct: number;
    home_short_video_enabled: boolean;
    home_short_video_url: string;
    home_short_video_poster: string;
    home_short_video_title: string;
    home_short_video_cta_label: string;
    home_short_video_cta_href: string;
    home_short_video_delay_ms: number;
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    seo_canonical_url: string;
    seo_og_title: string;
    seo_og_description: string;
    seo_og_image: string;
    seo_og_image_alt: string;
    seo_twitter_card: string;
    seo_twitter_handle: string;
    seo_favicon_url: string;
    seo_google_site_verification: string;
    seo_robots_index: boolean;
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
    watermark_enabled: false,
    watermark_logo_public_id: "",
    watermark_logo_url: "",
    watermark_opacity: 70,
    watermark_position: "south_east",
    watermark_scale_pct: 18,
    home_short_video_enabled: false,
    home_short_video_url: "",
    home_short_video_poster: "",
    home_short_video_title: "Inside ProtoKeyLabs",
    home_short_video_cta_label: "",
    home_short_video_cta_href: "/shop",
    home_short_video_delay_ms: 5500,
    seo_title: "ProtoKeyLabs — Hand-Painted Anime Collectible Figures",
    seo_description: "",
    seo_keywords: "",
    seo_canonical_url: "https://protokeylabs.com",
    seo_og_title: "",
    seo_og_description: "",
    seo_og_image: "/og-image.png",
    seo_og_image_alt: "",
    seo_twitter_card: "summary_large_image",
    seo_twitter_handle: "",
    seo_favicon_url: "/favicon.svg",
    seo_google_site_verification: "",
    seo_robots_index: true,
    integrations: {},
  });
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingOgImage, setUploadingOgImage] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const ogImageInputRef = useRef<HTMLInputElement | null>(null);
  const faviconInputRef = useRef<HTMLInputElement | null>(null);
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
        if (res.settings) setSettings((prev) => ({ ...prev, ...res.settings }));
      })
      .catch(() => setErrMsg("Failed to load settings."));
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setErrMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await adminApi.uploadWatermarkLogo(fd);
      setSettings((prev) => ({
        ...prev,
        watermark_logo_public_id: res.public_id || prev.watermark_logo_public_id,
        watermark_logo_url: res.url || prev.watermark_logo_url,
        watermark_enabled: true,
      }));
      setMsg("Watermark logo uploaded to Cloudinary and enabled.");
      setTimeout(() => setMsg(""), 4000);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string; errors?: { file?: string[] } } } })?.response?.data;
      setErrMsg(apiMsg?.errors?.file?.[0] || apiMsg?.message || "Watermark logo upload failed.");
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const handleShortVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    setErrMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await adminApi.uploadShortVideo(fd);
      setSettings((prev) => ({
        ...prev,
        home_short_video_url: res.url || prev.home_short_video_url,
        home_short_video_poster: res.thumbnail_url || prev.home_short_video_poster,
        home_short_video_enabled: true,
      }));
      const durText = typeof res.duration === "number" ? ` (${Math.round(res.duration)}s)` : "";
      setMsg(`Short video reel uploaded to Cloudinary${durText} and enabled.`);
      setTimeout(() => setMsg(""), 4000);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string; errors?: { file?: string[] } } } })?.response?.data;
      setErrMsg(apiMsg?.errors?.file?.[0] || apiMsg?.message || "Short video upload failed.");
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleSeoAssetUpload = async (
    kind: "og_image" | "favicon",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (kind === "og_image") setUploadingOgImage(true);
    else setUploadingFavicon(true);
    setErrMsg("");
    try {
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await adminApi.uploadSeoAsset(fd);
      if (kind === "og_image") {
        setSettings((prev) => ({ ...prev, seo_og_image: res.url || prev.seo_og_image }));
        setMsg("OG share image uploaded and synced to site HTML.");
      } else {
        setSettings((prev) => ({ ...prev, seo_favicon_url: res.url || prev.seo_favicon_url }));
        setMsg("Favicon uploaded and synced to site HTML.");
      }
      setTimeout(() => setMsg(""), 4000);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string; errors?: { file?: string[] } } } })?.response?.data;
      setErrMsg(apiMsg?.errors?.file?.[0] || apiMsg?.message || "SEO image upload failed.");
    } finally {
      if (kind === "og_image") {
        setUploadingOgImage(false);
        if (ogImageInputRef.current) ogImageInputRef.current.value = "";
      } else {
        setUploadingFavicon(false);
        if (faviconInputRef.current) faviconInputRef.current.value = "";
      }
    }
  };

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
          { id: "media", label: "Watermark & video" },
          { id: "seo", label: "SEO & sharing" },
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

          {activeTab === "media" && (
            <div className="space-y-8">
              {/* Cloudinary Watermark System */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#262626]">
                  <div>
                    <h2 className="text-base font-semibold text-[#F4F2EE]">
                      Cloudinary image watermark
                    </h2>
                    <p className="text-xs text-[#A09FA8] mt-0.5">
                      Upload a transparent PNG or WEBP website logo. Once enabled, all existing and newly uploaded Cloudinary images and videos display this watermark automatically.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#F4F2EE] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.watermark_enabled)}
                      onChange={(e) => setSettings({ ...settings, watermark_enabled: e.target.checked })}
                      className="accent-[#E8A03A]"
                    />
                    Enable auto-watermark
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-[8px] bg-[#181818] border border-[#262626]">
                  <div className="w-24 h-24 rounded-[6px] border border-[#262626] bg-[#0A0A0A] flex items-center justify-center overflow-hidden shrink-0">
                    {settings.watermark_logo_url ? (
                      <img
                        src={settings.watermark_logo_url}
                        alt="Watermark logo"
                        className="max-w-full max-h-full object-contain p-2"
                      />
                    ) : (
                      <span className="font-mono text-[11px] text-[#A09FA8] text-center px-2">
                        No logo
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingLogo}
                        onClick={() => logoInputRef.current?.click()}
                        className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {uploadingLogo ? "Uploading logo..." : settings.watermark_logo_url ? "Replace watermark logo" : "Upload logo to Cloudinary"}
                      </button>
                      {settings.watermark_logo_public_id && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              watermark_enabled: false,
                              watermark_logo_public_id: "",
                              watermark_logo_url: "",
                            })
                          }
                          className="px-3 py-2 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E5605A] cursor-pointer"
                        >
                          Clear logo
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#A09FA8]">
                      Recommended: a single transparent PNG/WEBP logo or wordmark (avoid multi-row grid sheets — use <span className="text-[#F4F2EE]">Repeat across full image &amp; video (tiled)</span> below), max 4 MB. Public ID:{" "}
                      <span className="font-mono text-[#F4F2EE]">
                        {settings.watermark_logo_public_id || "Not set"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#A09FA8] mb-1">Placement</label>
                    <select
                      value={settings.watermark_position}
                      onChange={(e) => setSettings({ ...settings, watermark_position: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] text-xs"
                    >
                      <option value="tiled">Repeat across full image &amp; video (tiled)</option>
                      <option value="south_east">Bottom right</option>
                      <option value="south_west">Bottom left</option>
                      <option value="north_east">Top right</option>
                      <option value="north_west">Top left</option>
                      <option value="center">Center</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#A09FA8] mb-1">
                      Opacity ({settings.watermark_opacity}%)
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={settings.watermark_opacity}
                      onChange={(e) => setSettings({ ...settings, watermark_opacity: Number(e.target.value) })}
                      className="w-full accent-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#A09FA8] mb-1">
                      Tile / logo width ({settings.watermark_scale_pct}% of photo)
                    </label>
                    <input
                      type="range"
                      min={8}
                      max={100}
                      step={2}
                      value={settings.watermark_scale_pct}
                      onChange={(e) => setSettings({ ...settings, watermark_scale_pct: Number(e.target.value) })}
                      className="w-full accent-[#E8A03A]"
                    />
                  </div>
                </div>
              </div>

              {/* Homepage Interactive Short Video Popup */}
              <div className="space-y-4 pt-6 border-t border-[#262626]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#262626]">
                  <div>
                    <h2 className="text-base font-semibold text-[#F4F2EE]">
                      Homepage floating short video (reel popup)
                    </h2>
                    <p className="text-xs text-[#A09FA8] mt-0.5">
                      Appears in the bottom-right corner 5–7 seconds after landing on the homepage, muted &amp; autoplaying with a close button.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#F4F2EE] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.home_short_video_enabled)}
                      onChange={(e) => setSettings({ ...settings, home_short_video_enabled: e.target.checked })}
                      className="accent-[#E8A03A]"
                    />
                    Show on homepage
                  </label>
                </div>

                <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E8A03A]/40 text-xs text-[#F4F2EE] space-y-1">
                  <p className="font-semibold text-[#E8A03A]">Required vertical reel video dimensions &amp; limits</p>
                  <p className="text-[#A09FA8]">
                    Aspect ratio: <span className="font-mono text-[#F4F2EE]">9:16 portrait (1080 × 1920 px)</span> • Max length:{" "}
                    <span className="font-mono text-[#F4F2EE]">60 seconds (1 min)</span> • Formats:{" "}
                    <span className="font-mono text-[#F4F2EE]">MP4 / WEBM / MOV (max 50 MB)</span>
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-[8px] bg-[#181818] border border-[#262626]">
                  <div className="w-[100px] aspect-[9/16] rounded-[8px] border border-[#262626] bg-[#0A0A0A] overflow-hidden flex items-center justify-center shrink-0">
                    {settings.home_short_video_url ? (
                      <video
                        src={settings.home_short_video_url}
                        poster={settings.home_short_video_poster || undefined}
                        controls
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-mono text-[11px] text-[#A09FA8] text-center px-2">
                        9:16 Reel
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-3 w-full">
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      onChange={handleShortVideoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingVideo}
                        onClick={() => videoInputRef.current?.click()}
                        className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {uploadingVideo ? "Uploading to Cloudinary..." : settings.home_short_video_url ? "Replace reel video" : "Upload reel video to Cloudinary"}
                      </button>
                      {settings.home_short_video_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              home_short_video_enabled: false,
                              home_short_video_url: "",
                              home_short_video_poster: "",
                            })
                          }
                          className="px-3 py-2 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E5605A] cursor-pointer"
                        >
                          Remove video
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#A09FA8] mb-1">Overlay title</label>
                        <input
                          type="text"
                          maxLength={80}
                          value={settings.home_short_video_title}
                          onChange={(e) => setSettings({ ...settings, home_short_video_title: e.target.value })}
                          placeholder="Inside ProtoKeyLabs"
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs text-[#F4F2EE]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#A09FA8] mb-1">
                          Popup delay ({((settings.home_short_video_delay_ms || 5500) / 1000).toFixed(1)}s)
                        </label>
                        <input
                          type="number"
                          min={3000}
                          max={15000}
                          step={500}
                          value={settings.home_short_video_delay_ms}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              home_short_video_delay_ms: Math.min(15000, Math.max(3000, Number(e.target.value) || 5500)),
                            })
                          }
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs font-mono text-[#F4F2EE]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#A09FA8] mb-1">Modal CTA label (optional)</label>
                        <input
                          type="text"
                          maxLength={40}
                          value={settings.home_short_video_cta_label}
                          onChange={(e) => setSettings({ ...settings, home_short_video_cta_label: e.target.value })}
                          placeholder="Shop figures"
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs text-[#F4F2EE]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#A09FA8] mb-1">Modal CTA link</label>
                        <input
                          type="text"
                          maxLength={255}
                          value={settings.home_short_video_cta_href}
                          onChange={(e) => setSettings({ ...settings, home_short_video_cta_href: e.target.value })}
                          placeholder="/shop"
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs font-mono text-[#F4F2EE]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-[#262626] pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#F4F2EE]">Search engine basics</h2>
                    <p className="text-xs text-[#A09FA8] mt-1">
                      Saved changes sync to both the live SPA and static <span className="font-mono">index.html</span> so Google, WhatsApp, X, Facebook, and Discord see updates immediately.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#F4F2EE] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.seo_robots_index)}
                      onChange={(e) => setSettings({ ...settings, seo_robots_index: e.target.checked })}
                      className="accent-[#E8A03A]"
                    />
                    Allow indexing
                  </label>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm text-[#A09FA8]">Default meta title</label>
                    <span className="text-xs font-mono text-[#A09FA8]">{settings.seo_title.length}/60 recommended</span>
                  </div>
                  <input
                    type="text"
                    maxLength={120}
                    value={settings.seo_title}
                    onChange={(e) => setSettings({ ...settings, seo_title: e.target.value })}
                    placeholder="ProtoKeyLabs — Hand-Painted Anime Collectible Figures"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm text-[#A09FA8]">Default meta description</label>
                    <span className="text-xs font-mono text-[#A09FA8]">{settings.seo_description.length}/160 recommended</span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={320}
                    value={settings.seo_description}
                    onChange={(e) => setSettings({ ...settings, seo_description: e.target.value })}
                    placeholder="Shop 8K UV resin and hand-painted anime & gaming collectible figures crafted by ProtoKeyLabs Studio."
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#A09FA8] mb-1">Keywords (optional, comma-separated)</label>
                    <input
                      type="text"
                      maxLength={500}
                      value={settings.seo_keywords}
                      onChange={(e) => setSettings({ ...settings, seo_keywords: e.target.value })}
                      placeholder="anime figures, resin statues, custom 3D figures"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#A09FA8] mb-1">Canonical site URL</label>
                    <input
                      type="url"
                      maxLength={255}
                      value={settings.seo_canonical_url}
                      onChange={(e) => setSettings({ ...settings, seo_canonical_url: e.target.value })}
                      placeholder="https://protokeylabs.com"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-[#A09FA8] mb-1">Google Search Console verification code</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={settings.seo_google_site_verification}
                    onChange={(e) => setSettings({ ...settings, seo_google_site_verification: e.target.value })}
                    placeholder="Paste only the content value from the google-site-verification meta tag"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-5 border-t border-[#262626]">
                <div>
                  <h2 className="text-base font-semibold text-[#F4F2EE]">Open Graph &amp; Twitter / X card</h2>
                  <p className="text-xs text-[#A09FA8] mt-1">
                    Controls how your link looks when shared on WhatsApp, Instagram DMs, X/Twitter, Facebook, Discord, and LinkedIn.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-[8px] bg-[#181818] border border-[#262626]">
                  <div className="w-full sm:w-[240px] aspect-[1200/630] rounded-[6px] border border-[#262626] bg-[#0A0A0A] overflow-hidden flex items-center justify-center shrink-0">
                    {settings.seo_og_image ? (
                      <img
                        src={settings.seo_og_image}
                        alt={settings.seo_og_image_alt || "OG preview"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-mono text-[11px] text-[#A09FA8]">1200 × 630</span>
                    )}
                  </div>
                  <div className="flex-1 space-y-3 w-full">
                    <input
                      ref={ogImageInputRef}
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      onChange={(e) => handleSeoAssetUpload("og_image", e)}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingOgImage}
                        onClick={() => ogImageInputRef.current?.click()}
                        className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-xs cursor-pointer disabled:opacity-50"
                      >
                        {uploadingOgImage ? "Uploading..." : settings.seo_og_image ? "Replace OG image" : "Upload OG image"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, seo_og_image: "/og-image.png" })}
                        className="px-3 py-2 rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-xs text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                      >
                        Reset default
                      </button>
                    </div>
                    <p className="text-[11px] text-[#A09FA8]">
                      Recommended: <span className="font-mono text-[#F4F2EE]">1200 × 630 px</span> PNG / JPG / WEBP (max 4 MB). Uploaded without watermark.
                    </p>
                    <input
                      type="text"
                      maxLength={500}
                      value={settings.seo_og_image}
                      onChange={(e) => setSettings({ ...settings, seo_og_image: e.target.value })}
                      placeholder="/og-image.png or https://..."
                      className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs font-mono text-[#F4F2EE]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#A09FA8] mb-1">OG / Share title (optional)</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={settings.seo_og_title}
                      onChange={(e) => setSettings({ ...settings, seo_og_title: e.target.value })}
                      placeholder="Defaults to meta title"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#A09FA8] mb-1">OG image alt text</label>
                    <input
                      type="text"
                      maxLength={160}
                      value={settings.seo_og_image_alt}
                      onChange={(e) => setSettings({ ...settings, seo_og_image_alt: e.target.value })}
                      placeholder="ProtoKeyLabs Studio banner"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-[#A09FA8] mb-1">OG / Share description (optional)</label>
                  <textarea
                    rows={2}
                    maxLength={320}
                    value={settings.seo_og_description}
                    onChange={(e) => setSettings({ ...settings, seo_og_description: e.target.value })}
                    placeholder="Defaults to meta description"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#A09FA8] mb-1">Twitter / X card type</label>
                    <select
                      value={settings.seo_twitter_card}
                      onChange={(e) => setSettings({ ...settings, seo_twitter_card: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    >
                      <option value="summary_large_image">Large image card (recommended)</option>
                      <option value="summary">Compact summary card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-[#A09FA8] mb-1">Twitter / X handle (optional)</label>
                    <input
                      type="text"
                      maxLength={32}
                      value={settings.seo_twitter_handle}
                      onChange={(e) => setSettings({ ...settings, seo_twitter_handle: e.target.value })}
                      placeholder="@protokeylabs"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2.5 font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-[8px] bg-[#0A0A0A] border border-[#262626] space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#A09FA8]">Live link share preview</div>
                  <div className="max-w-md rounded-[8px] overflow-hidden border border-[#262626] bg-[#121212]">
                    {settings.seo_og_image && settings.seo_twitter_card === "summary_large_image" && (
                      <div className="aspect-[1200/630] bg-[#0A0A0A] overflow-hidden">
                        <img
                          src={settings.seo_og_image}
                          alt={settings.seo_og_image_alt || "Share preview"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-3 space-y-1">
                      <div className="text-[11px] font-mono text-[#A09FA8] truncate">
                        {(settings.seo_canonical_url || "https://protokeylabs.com").replace(/^https?:\/\//i, "")}
                      </div>
                      <div className="text-sm font-semibold text-[#F4F2EE] line-clamp-1">
                        {settings.seo_og_title || settings.seo_title || "ProtoKeyLabs"}
                      </div>
                      <div className="text-xs text-[#A09FA8] line-clamp-2">
                        {settings.seo_og_description || settings.seo_description || "Hand-painted anime collectible figures."}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-5 border-t border-[#262626]">
                <div>
                  <h2 className="text-base font-semibold text-[#F4F2EE]">Favicon (browser tab icon)</h2>
                  <p className="text-xs text-[#A09FA8] mt-1">
                    Shown on browser tabs, bookmarks, and Google search results next to your domain.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-[8px] bg-[#181818] border border-[#262626]">
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-16 h-16 rounded-[8px] border border-[#262626] bg-[#0A0A0A] flex items-center justify-center p-2">
                      {settings.seo_favicon_url ? (
                        <img src={settings.seo_favicon_url} alt="Favicon preview" className="w-full h-full object-contain" />
                      ) : (
                        <span className="font-mono text-[10px] text-[#A09FA8]">ICON</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-t-[6px] bg-[#121212] border border-[#262626] text-xs text-[#F4F2EE]">
                      {settings.seo_favicon_url && (
                        <img src={settings.seo_favicon_url} alt="" className="w-4 h-4 object-contain rounded-[2px]" />
                      )}
                      <span className="max-w-[110px] truncate">{settings.store_name || "ProtoKeyLabs"}</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 w-full">
                    <input
                      ref={faviconInputRef}
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      onChange={(e) => handleSeoAssetUpload("favicon", e)}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingFavicon}
                        onClick={() => faviconInputRef.current?.click()}
                        className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-xs cursor-pointer disabled:opacity-50"
                      >
                        {uploadingFavicon ? "Uploading..." : "Upload favicon"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, seo_favicon_url: "/favicon.svg" })}
                        className="px-3 py-2 rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-xs text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                      >
                        Reset default
                      </button>
                    </div>
                    <p className="text-[11px] text-[#A09FA8]">
                      Recommended: square <span className="font-mono text-[#F4F2EE]">512 × 512 px</span> PNG / WEBP / JPG (max 4 MB). Uploaded without watermark.
                    </p>
                    <input
                      type="text"
                      maxLength={500}
                      value={settings.seo_favicon_url}
                      onChange={(e) => setSettings({ ...settings, seo_favicon_url: e.target.value })}
                      placeholder="/favicon.svg or https://..."
                      className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs font-mono text-[#F4F2EE]"
                    />
                  </div>
                </div>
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

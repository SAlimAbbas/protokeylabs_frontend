import React, { useState } from "react";
import { API_BASE_URL, customerApi } from "@/services/api";
import { GoogleIcon } from "@/components/icons";

interface GoogleLoginButtonProps {
  label?: string;
  redirect?: string;
  onError?: (error: string) => void;
  className?: string;
}

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  label = "Continue with Google",
  redirect,
  onError,
  className = "",
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const getTargetRedirect = () => {
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
      return redirect;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const paramRedirect = urlParams.get("redirect") || "/account/orders";
    return paramRedirect.startsWith("/") && !paramRedirect.startsWith("//")
      ? paramRedirect
      : "/account/orders";
  };

  const handleGoogleClick = async () => {
    setIsLoading(true);
    try {
      const targetRedirect = getTargetRedirect();
      const res = await customerApi.getGoogleAuthUrl({
        redirect: targetRedirect,
      });

      if (res.configured && res.url) {
        window.location.href = res.url;
      } else if (onError) {
        onError(
          res.message || "Google Sign-In is not configured on this server.",
        );
        setIsLoading(false);
      } else {
        window.location.href = `${API_BASE_URL}/auth/google/redirect?redirect=${encodeURIComponent(targetRedirect)}`;
      }
    } catch {
      if (onError) {
        onError("Unable to initiate Google Sign-In. Please try again later.");
      }
      setIsLoading(false);
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        id="google-login-btn"
        onClick={handleGoogleClick}
        disabled={isLoading}
        className="w-full py-3 px-4 border border-[#262626] bg-[#181818] hover:border-[#E8A03A] text-[#F4F2EE] font-medium text-sm rounded-md flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
      >
        {isLoading ? (
          "Connecting to Google..."
        ) : (
          <>
            <GoogleIcon size={20} />

            <span>Continue with Google</span>
          </>
        )}
      </button>
    </div>
  );
};

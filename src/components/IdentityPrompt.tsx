import { Button } from "@/components/ui/button";
import { FcGoogle } from "react-icons/fc";

export function IdentityPrompt({
  onGoogle,
  onGuest,
}: {
  onGoogle: () => void;
  onGuest: () => void;
}) {
  return (
    <div className="w-80 rounded-2xl bg-white shadow-2xl border border-gray-200 p-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">🎙</span>
        <h3 className="font-semibold text-gray-900">
          Connected to Acmevoice
        </h3>
      </div>

      {/* Subtitle */}
      <p className="text-sm text-gray-600 mb-4">
        Want me to remember you?
      </p>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        {/* Google SSO */}
        <Button
          onClick={onGoogle}
          className="flex items-center justify-center gap-2 bg-white text-gray-900 border border-gray-300 hover:bg-gray-50"
        >
          <FcGoogle className="w-5 h-5" />
          Continue with Google
        </Button>

        {/* Guest */}
        <button
          onClick={onGuest}
          className="text-sm text-gray-500 hover:text-gray-700 transition"
        >
          Continue as Guest
        </button>
      </div>

      {/* Trust note */}
      <p className="mt-4 text-xs text-gray-400 text-center">
        We’ll only use this to personalize your experience.
      </p>
    </div>
  );
}

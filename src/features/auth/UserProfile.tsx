
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Pencil, UserPlus, UserRound } from "lucide-react";
import axios from "axios";
import type { AuthUser } from "./types/auth-user";
import { apiClient, clearAuthSession } from "@/lib/api-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProfilePictureSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number | string;
  folder: string;
  signature: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data;
    if (typeof responseData === "string") return responseData;

    if (isRecord(responseData)) {
      const payload = responseData;
      if (typeof payload.message === "string") return payload.message;
      if (typeof payload.error === "string") return payload.error;
    }

    return error.message;
  }

  return error instanceof Error ? error.message : "Unexpected upload error.";
}

export function UserProfile() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await apiClient.get<AuthUser>("/auth/me");

        if (active) {
          setUser(response.data);
        }
      } catch (error) {
        console.error("Unable to load user profile:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setImageFailed(false);
  }, [user?.profilePicUrl]);

  const displayName = user?.username?.trim() || user?.email || "User";

  const initials = displayName
    .split(/[\s.@_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const displayRole = user?.roles?.length
    ? user.roles
        .map((role) =>
          role.replace(/^ROLE_/, "").replace(/_/g, " ")
        )
        .join(", ")
    : "User";
  const isAdmin = user?.roles?.some(
    (role) => role.replace(/^ROLE_/i, "").toUpperCase() === "ADMIN",
  );

  function openProfileEditor() {
    if (!user) return;
    setPhotoPreview("");
    setPhotoFile(null);
    setPhotoError("");
    setEditing(true);
    setOpen(false);
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoFile(null);
      setPhotoPreview("");
      setPhotoError("Choose an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setPhotoFile(null);
      setPhotoPreview("");
      setPhotoError("The profile picture must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        setPhotoFile(file);
        setPhotoPreview(result);
        setPhotoError("");
      }
    };
    reader.onerror = () => {
      setPhotoError("Could not read the selected image. Please try again.");
    };
    reader.readAsDataURL(file);
  }

  async function handlePhotoSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photoFile || savingPhoto) return;

    setSavingPhoto(true);
    setPhotoError("");

    try {
      const signatureResponse = await apiClient.post<ProfilePictureSignature>(
        "/auth/profile-picture/signature",
      );
      const { cloudName, apiKey, timestamp, folder, signature } =
        signatureResponse.data;
      if (
        !cloudName ||
        !apiKey ||
        !timestamp ||
        !folder ||
        !signature
      ) {
        throw new Error("The server returned incomplete Cloudinary upload details.");
      }

      const uploadForm = new FormData();
      uploadForm.append("file", photoFile);
      uploadForm.append("api_key", apiKey);
      uploadForm.append("timestamp", String(timestamp));
      uploadForm.append("folder", folder);
      uploadForm.append("signature", signature);

      const cloudinaryResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: "POST",
          body: uploadForm,
        },
      );
      const cloudinaryPayload: unknown = await cloudinaryResponse.json();
      const cloudinaryResult = isRecord(cloudinaryPayload)
        ? cloudinaryPayload
        : {};

      if (!cloudinaryResponse.ok) {
        const cloudinaryError = cloudinaryResult.error;
        throw new Error(
          isRecord(cloudinaryError) &&
            typeof cloudinaryError.message === "string"
            ? cloudinaryError.message
            : "Cloudinary upload failed.",
        );
      }

      if (typeof cloudinaryResult.secure_url !== "string") {
        throw new Error("Cloudinary did not return a secure image URL.");
      }
      const secureUrl = cloudinaryResult.secure_url;

      const response = await apiClient.put<AuthUser>(
        "/auth/profile-picture",
        { profilePicUrl: secureUrl },
      );
      setUser((previous) =>
        previous
          ? {
              ...previous,
              ...response.data,
              profilePicUrl: response.data.profilePicUrl ?? secureUrl,
            }
          : response.data,
      );
      setEditing(false);
    } catch (error) {
      console.error("Unable to update profile picture:", error);
      setPhotoError(getErrorMessage(error));
    } finally {
      setSavingPhoto(false);
    }
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      // Revoke the refresh token and clear its HttpOnly cookie.
      await apiClient.post(
        "/auth/logout",
        {},
        { withCredentials: true }
      );
    } catch (error) {
      // Continue local logout even if the server is unavailable.
      console.error("Logout request failed:", error);
    } finally {
      clearAuthSession();
      setUser(null);
      setOpen(false);
      setLoggingOut(false);

      // Prevent returning to the dashboard using browser history.
      navigate("/login", { replace: true });
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-100 sm:gap-3"
        aria-label="Open user profile"
        aria-expanded={open}
      >
        <ProfileAvatar
          url={user?.profilePicUrl}
          initials={loading ? null : initials || "U"}
          failed={imageFailed}
          onImageError={() => setImageFailed(true)}
        />

        <div className="hidden text-left sm:block">
          <div className="max-w-[180px] truncate text-sm font-semibold text-slate-800">
            {loading ? "Loading..." : displayName}
          </div>

          <div className="max-w-[180px] truncate text-xs text-slate-500">
            {displayRole}
          </div>
        </div>

        <ChevronDown
          size={16}
          className={`hidden text-slate-500 transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 cursor-default"
            aria-label="Close profile menu"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <ProfileAvatar
                url={user?.profilePicUrl}
                initials={initials || "U"}
                failed={imageFailed}
                onImageError={() => setImageFailed(true)}
                large
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-800">
                  {displayName}
                </div>

                <div className="mt-1 truncate text-xs text-slate-500">
                  {user?.email || ""}
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  {displayRole}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={openProfileEditor}
              disabled={!user}
              className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={17} />
              Change profile picture
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/app/users");
                }}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <UserPlus size={17} />
                Manage users
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={17} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </>
      )}

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-w-md p-0">
          <form onSubmit={handlePhotoSave}>
            <DialogHeader className="border-b border-slate-200 px-6 py-5">
              <DialogTitle className="text-xl">Change profile picture</DialogTitle>
              <DialogDescription>
                Choose a new image for your account.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 px-6 py-5">
              <div className="flex items-center gap-4">
                <ProfileAvatar
                  url={photoPreview || user?.profilePicUrl}
                  initials={initials || "U"}
                  failed={false}
                  onImageError={() => undefined}
                  large
                />
                <div>
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={savingPhoto}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    Choose photo
                  </button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    disabled={savingPhoto}
                    className="hidden"
                  />
                  <p className="mt-1 text-xs text-slate-500">Image file, maximum 2 MB.</p>
                </div>
              </div>
              {photoError && (
                <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {photoError}
                </p>
              )}
            </div>

            <DialogFooter className="sticky bottom-0 bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setEditing(false)}
                disabled={savingPhoto}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPhoto || !photoFile}
                className="rounded-md bg-[#3E8828] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#347321] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPhoto ? "Uploading..." : "Save photo"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface ProfileAvatarProps {
  url?: string | null;
  initials: string | null;
  failed: boolean;
  onImageError: () => void;
  large?: boolean;
}

function ProfileAvatar({
  url,
  initials,
  failed,
  onImageError,
  large = false,
}: ProfileAvatarProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#3E8828] text-sm font-semibold text-white ${
        large ? "h-10 w-10" : "h-9 w-9"
      }`}
    >
      {url && !failed ? (
        <img
          src={url}
          alt="Profile"
          className="h-full w-full object-cover"
          onError={onImageError}
        />
      ) : initials ? (
        initials
      ) : (
        <UserRound size={18} />
      )}
    </div>
  );
}

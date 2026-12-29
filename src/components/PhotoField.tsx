import { useRef, useState } from "react";
import { photoUrl, uploadPhoto } from "../lib/photos";

export default function PhotoField({
  id,
  label,
  path,
  isSignedIn,
  onSignIn,
  onChange,
}: {
  id: string;
  label: string;
  path?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onChange: (path: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [problem, setProblem] = useState("");
  const url = photoUrl(path);

  const upload = async (file?: File) => {
    if (!file) return;
    setProblem("");
    setIsUploading(true);
    const result = await uploadPhoto(file);
    setIsUploading(false);
    if ("path" in result) onChange(result.path);
    else setProblem(result.problem);
  };

  return (
    <div className="photo-field" role="group" aria-label={label}>
      {url ? <img src={url} alt="" /> : <span className="photo-placeholder" aria-hidden="true" />}
      <div>
        <p>{label}</p>
        <div className="photo-actions">
          <button
            id={id}
            className="edit-button"
            type="button"
            disabled={isUploading}
            onClick={() => (isSignedIn ? inputRef.current?.click() : onSignIn())}
          >
            {isUploading
              ? "Uploading…"
              : !isSignedIn
                ? "Sign in to upload"
                : path
                  ? "Change photo"
                  : "Upload photo"}
          </button>
          {path && !isUploading && (
            <button className="image-button" type="button" onClick={() => onChange("")}>
              Remove
            </button>
          )}
        </div>
        {problem && (
          <small className="photo-problem" role="alert">
            {problem}
          </small>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          void upload(event.target.files?.[0]);
          // Lets the same file be chosen again.
          event.target.value = "";
        }}
      />
    </div>
  );
}

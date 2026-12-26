import { useEffect, useMemo, useRef, useState } from "react";
import { checkImageFile, checkMediaFile, isVideoFile } from "../../utils/validators";
import Button from "./Button";

// Picks an image from the person's own computer. Works with a click or drag and drop,
// shows a preview, and checks type and size before anything is sent.
export default function FileDrop({
  id,
  label,
  hint,
  required,
  file,
  currentUrl,
  onChange,
  error,
  shape = "wide",
  media = false,
  currentIsVideo = false,
  children,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");

  // A temporary address for showing the chosen file before it is uploaded.
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function take(chosen) {
    if (!chosen) return;
    const problem = media ? checkMediaFile(chosen) : checkImageFile(chosen);
    setLocalError(problem);
    if (!problem) onChange(chosen);
  }

  const shown = preview || currentUrl;
  const shownError = localError || error;
  const box = shape === "square" ? "aspect-square" : "aspect-[4/3]";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label flex items-baseline gap-2 text-ink-2!">
        <span>{label}</span>
        {required && <span className="text-safe">*</span>}
        {hint && <span className="ml-auto normal-case tracking-normal text-mute">{hint}</span>}
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          take(e.dataTransfer.files?.[0]);
        }}
        className={`relative flex ${box} w-full flex-col items-center justify-center overflow-hidden border-2 border-dashed transition-colors ${
          dragging ? "border-safe bg-tape/40" : shownError ? "border-bad bg-bad/5" : "border-ink bg-paper-2"
        }`}
      >
        {shown ? (
          (file ? isVideoFile(file) : currentIsVideo) ? (
            <video src={shown} controls muted playsInline className="absolute inset-0 h-full w-full bg-film object-contain" />
          ) : (
            <img src={shown} alt="Preview" className="absolute inset-0 h-full w-full object-cover" />
          )
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
            </svg>
            <p className="font-display text-lg font-bold">{media ? "Drop a picture or video here" : "Drop a picture here"}</p>
            <p className="label">or choose it from your computer</p>
          </div>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={media ? "image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm" : "image/jpeg,image/png,image/gif,image/webp"}
          className="sr-only"
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" className="px-3! py-1.5! text-[0.7rem]!" onClick={() => inputRef.current?.click()}>
          {shown ? "Replace file" : media ? "Choose file" : "Choose picture"}
        </Button>
        {file && (
          <span className="label truncate normal-case tracking-normal">
            {file.name} · {(file.size / 1024).toFixed(0)} KB
          </span>
        )}
        {children}
      </div>
      <p className="label normal-case tracking-normal">
        {media ? "Pictures: JPG, PNG, GIF, WEBP up to 5 MB. Videos: MP4, MOV, WEBM up to 80 MB." : "JPG, PNG, GIF or WEBP. Up to 5 MB."}
      </p>
      {shownError && (
        <p role="alert" className="text-sm font-medium text-bad">
          {shownError}
        </p>
      )}
    </div>
  );
}

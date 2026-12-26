"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button, CloseIcon, PhotoIcon } from "@/components/ui";
import { maxPhotoBytes, photoTypes, photoUrl } from "@/lib/photos";

const offline = "Check your connection and try again.";

async function readProblem(response: Response) {
  const body: { message?: string } = await response.json().catch(() => ({}));
  return body.message ?? offline;
}

/** Null when it worked, otherwise what went wrong. */
async function upload(file: File, onSaved: (id: string) => void) {
  if (!photoTypes.includes(file.type)) return "Use a JPEG, PNG or WebP photo.";
  if (file.size > maxPhotoBytes) return "This photo is over 10 MB.";
  try {
    const response = await fetch("/api/photos", { method: "POST", body: file });
    if (!response.ok) return await readProblem(response);
    onSaved(((await response.json()) as { id: string }).id);
    return null;
  } catch {
    return offline;
  }
}

export function PhotoPicker({ saved }: { saved: string[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(saved);
  const [waiting, setWaiting] = useState(0);
  const [problems, setProblems] = useState<string[]>([]);

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // lets the same photo be chosen again
    setProblems([]);
    setWaiting(files.length);

    const queue = [...files];
    async function work() {
      for (let file = queue.shift(); file; file = queue.shift()) {
        const problem = await upload(file, (id) => setPhotos((ids) => [...ids, id]));
        if (problem) setProblems((list) => [...list, `${file.name}: ${problem}`]);
        setWaiting((count) => count - 1);
      }
    }
    await Promise.all([work(), work(), work()]); // three at a time
  }

  async function remove(id: string) {
    setProblems([]);
    try {
      const response = await fetch(photoUrl(id), { method: "DELETE" });
      if (response.ok || response.status === 404) {
        setPhotos((ids) => ids.filter((other) => other !== id));
      } else {
        setProblems([await readProblem(response)]);
      }
    } catch {
      setProblems([offline]);
    }
  }

  const saving = waiting > 0;

  return (
    <div>
      <input
        ref={input}
        type="file"
        accept={photoTypes.join(",")}
        multiple
        hidden
        onChange={add}
      />
      <Button
        size="lg"
        className="w-full sm:w-auto"
        disabled={saving}
        onClick={() => input.current?.click()}
      >
        <PhotoIcon className="size-5" />
        {photos.length ? "Add more photos" : "Choose photos"}
      </Button>

      <p role="status" className="mt-5 text-subhead font-medium empty:hidden">
        {saving
          ? `Saving ${waiting} ${waiting === 1 ? "photo" : "photos"}…`
          : photos.length > 0 &&
            `${photos.length} ${photos.length === 1 ? "photo" : "photos"} saved`}
      </p>
      {problems.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 text-subhead wrap-anywhere text-danger">
          {problems.map((problem, index) => (
            <li key={index}>{problem}</li>
          ))}
        </ul>
      )}
      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {photos.map((id, index) => (
            <li key={id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- private, needs the person's cookie */}
              <img
                src={photoUrl(id)}
                alt={`Your photo ${index + 1}`}
                loading="lazy"
                className="aspect-square w-full rounded-md bg-fill object-cover"
              />
              <Button
                variant="glass"
                size="sm"
                iconOnly
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-1.5 right-1.5"
                onClick={() => remove(id)}
              >
                <CloseIcon className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

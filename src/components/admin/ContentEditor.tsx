"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, FileText, Save, Settings } from "lucide-react";
import { saveSiteContent, saveSiteSettings } from "@/lib/actions/content";
import {
  SITE_CONTENT_FIELDS,
  SITE_SETTINGS_FIELDS,
} from "@/lib/content-fields";
import { cn } from "@/lib/utils";

interface ContentEditorProps {
  initialContent: Record<string, string>;
  initialSettings: Record<string, string>;
}

type EditorTab = "settings" | "content";

export function ContentEditor({
  initialContent,
  initialSettings,
}: ContentEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<EditorTab>("settings");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [settingsValues, setSettingsValues] =
    useState<Record<string, string>>(initialSettings);
  const [contentValues, setContentValues] =
    useState<Record<string, string>>(initialContent);

  const settingsGroups = Array.from(
    new Set(SITE_SETTINGS_FIELDS.map((f) => f.group))
  );
  const contentGroups = Array.from(
    new Set(SITE_CONTENT_FIELDS.map((f) => f.group))
  );

  const handleSaveSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    for (const field of SITE_SETTINGS_FIELDS) {
      formData.set(field.key, settingsValues[field.key] ?? "");
    }

    startTransition(async () => {
      const result = await saveSiteSettings(formData);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Enregistré." });
      router.refresh();
    });
  };

  const handleSaveContent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    for (const field of SITE_CONTENT_FIELDS) {
      formData.set(field.key, contentValues[field.key] ?? "");
    }

    startTransition(async () => {
      const result = await saveSiteContent(formData);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Enregistré." });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div
        className="inline-flex flex-wrap gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-hadika-green/10"
        role="tablist"
        aria-label="Sections de gestion des contenus"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "settings"}
          onClick={() => {
            setActiveTab("settings");
            setFeedback(null);
          }}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
            activeTab === "settings"
              ? "bg-hadika-green text-white"
              : "text-hadika-ink hover:bg-hadika-cream"
          )}
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          Coordonnées &amp; paramètres
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "content"}
          onClick={() => {
            setActiveTab("content");
            setFeedback(null);
          }}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
            activeTab === "content"
              ? "bg-hadika-green text-white"
              : "text-hadika-ink hover:bg-hadika-cream"
          )}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Textes du site
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ring-1",
            feedback.type === "error"
              ? "bg-red-50 text-red-800 ring-red-200"
              : "bg-hadika-green/10 text-hadika-green ring-hadika-green/20"
          )}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {activeTab === "settings" ? (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {settingsGroups.map((group) => (
            <section
              key={group}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-hadika-green">
                {group}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {SITE_SETTINGS_FIELDS.filter((f) => f.group === group).map(
                  (field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`setting-${field.key}`}
                        className="block text-sm font-semibold text-hadika-ink"
                      >
                        {field.label}
                      </label>
                      <input
                        id={`setting-${field.key}`}
                        type={field.type ?? "text"}
                        value={settingsValues[field.key] ?? ""}
                        onChange={(e) =>
                          setSettingsValues((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
                      />
                      {field.hint && (
                        <p className="mt-1 text-xs text-hadika-muted">
                          {field.hint}
                        </p>
                      )}
                    </div>
                  )
                )}
              </div>
            </section>
          ))}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-6 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isPending
                ? "Enregistrement..."
                : "Enregistrer les coordonnées et paramètres"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSaveContent} className="space-y-6">
          {contentGroups.map((group) => (
            <section
              key={group}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-hadika-green">
                {group}
              </h2>
              <div className="mt-5 space-y-5">
                {SITE_CONTENT_FIELDS.filter((f) => f.group === group).map(
                  (field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`content-${field.key}`}
                        className="block text-sm font-semibold text-hadika-ink"
                      >
                        {field.label}
                      </label>
                      {field.multiline ? (
                        <textarea
                          id={`content-${field.key}`}
                          rows={field.rows ?? 3}
                          value={contentValues[field.key] ?? ""}
                          onChange={(e) =>
                            setContentValues((prev) => ({
                              ...prev,
                              [field.key]: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm leading-relaxed focus:border-hadika-green focus:outline-none"
                        />
                      ) : (
                        <input
                          id={`content-${field.key}`}
                          type="text"
                          value={contentValues[field.key] ?? ""}
                          onChange={(e) =>
                            setContentValues((prev) => ({
                              ...prev,
                              [field.key]: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
                        />
                      )}
                      {field.hint && (
                        <p className="mt-1 text-xs text-hadika-muted">
                          {field.hint}
                        </p>
                      )}
                    </div>
                  )
                )}
              </div>
            </section>
          ))}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-6 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isPending ? "Enregistrement..." : "Enregistrer tous les textes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

"use client";
import { useState } from "react";
import { Button, Sheet } from "./ui";
export default function GeminiSettings({ apiKey, onSave, onClose }) {
  const [value, change] = useState(""),
    [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(key) {
    if (busy) return;
    if (key.startsWith("sk-")) return fail("Utilisez une clé Gemini de Google AI Studio.");
    setBusy(true);
    try {
      await onSave(key);
      onClose();
    } catch {
      setBusy(false);
      fail("Impossible de mémoriser la clé sur cet appareil.");
    }
  }
  return (
    <Sheet title="Réglages Gemini" onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          save(value.trim());
        }}
      >
        <p>
          {apiKey
            ? "Une clé est enregistrée sur cet appareil."
            : "Enregistrez votre clé une fois sur cet appareil."}{" "}
          Les demandes et la clé sont envoyées directement à Google quand vous
          utilisez Gemini.
        </p>
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Obtenir une clé Gemini</a>
        <label>
          {apiKey ? "Nouvelle clé API" : "Clé API Gemini"}
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <Button type="submit" disabled={busy || !value.trim()}>
          Enregistrer la clé
        </Button>
        {apiKey && (
          <Button tone="ghost" disabled={busy} onClick={() => save("")}>
            Oublier la clé
          </Button>
        )}
        {error && <p role="alert">{error}</p>}
      </form>
    </Sheet>
  );
}

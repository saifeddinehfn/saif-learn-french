"use client";
import { useState } from "react";
import { Button, Sheet } from "./ui";
export default function GeminiSettings({ apiKey, onSave, onClose }) {
  const [value, change] = useState(""),
    [error, fail] = useState("");
  function save(key) {
    try {
      onSave(key);
      onClose();
    } catch {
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
        <Button type="submit" disabled={!value.trim()}>
          Enregistrer la clé
        </Button>
        {apiKey && (
          <Button tone="ghost" onClick={() => save("")}>
            Oublier la clé
          </Button>
        )}
        {error && <p role="alert">{error}</p>}
      </form>
    </Sheet>
  );
}

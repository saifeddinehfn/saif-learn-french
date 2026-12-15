"use client";
import { useState } from "react";
import { Button, Sheet } from "./ui";
export default function GeminiSettings({ provider, onProvider, apiKey, onSave, onClose }) {
  const [choice, select] = useState(provider);
  const [value, change] = useState(""),
    [error, fail] = useState("");
  function save(key) {
    try {
      onProvider(choice);
      if (choice === "Gemini" && key !== undefined) onSave(key);
      onClose();
    } catch {
      fail("Impossible de mémoriser la clé sur cet appareil.");
    }
  }
  return (
    <Sheet title="Assistant de français" onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          save(value.trim() || undefined);
        }}
      >
        <label>Assistant sur cet appareil
          <select value={choice} onChange={e => select(e.target.value)}>
            <option>ChatGPT</option><option>Gemini</option>
          </select>
        </label>
        {choice === "ChatGPT" ? <>
          <p>Sans clé API. Prépare ta demande dans l’atelier et colle la réponse de ChatGPT. Dans le navigateur intégré de ChatGPT sur ordinateur, les outils du site peuvent aussi remplir le brouillon si ton compte le permet.</p>
          <small>Le son utilise la voix de l’appareil ou un enregistrement déjà disponible. Aucune requête Gemini dans ce mode.</small>
          <Button type="submit">Utiliser ChatGPT</Button>
        </> : <>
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
        <Button type="submit" disabled={!apiKey && !value.trim()}>
          {apiKey && !value.trim() ? "Utiliser Gemini" : "Enregistrer la clé"}
        </Button>
        {apiKey && (
          <Button tone="ghost" onClick={() => save("")}>
            Oublier la clé
          </Button>
        )}
        </>}
        {error && <p role="alert">{error}</p>}
      </form>
    </Sheet>
  );
}

"use client";
import { useState } from "react";
import { Button } from "./ui";
import { generate } from "../lib/gemini.mjs";
export function Reading({ apiKey, level, books, update, openChunk }) {
  const [selected, select] = useState(books.at(-1)?.id || ""),
    [title, setTitle] = useState(""),
    [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const book = books.find((b) => b.id === selected);
  const [from, setFrom] = useState(""),
    [to, setTo] = useState("");
  function patch(id, change) {
    update((list) => list.map((b) => (b.id === id ? change(b) : b)));
  }
  function add(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const id = crypto.randomUUID();
    update((list) => [
      ...list,
      { id, title: title.trim(), entries: [], excerpt: "", difficult: "" },
    ]);
    select(id);
    setTitle("");
    setFrom("");
    setTo("");
    fail("");
  }
  function pages(e) {
    e.preventDefault();
    const first = Number(from),
      last = Number(to);
    if (
      !Number.isInteger(first) ||
      first < 1 ||
      !Number.isInteger(last) ||
      last < first
    ) {
      fail("Vérifiez les numéros de pages.");
      return;
    }
    patch(book.id, (b) => ({
      ...b,
      entries: [
        ...b.entries,
        { first, last, date: new Date().toLocaleDateString("fr-FR") },
      ],
    }));
    setFrom("");
    setTo("");
    fail("");
  }
  async function assess() {
    setBusy(true);
    fail("");
    try {
      const r = await generate(apiKey, "book", {
        titre: book.title,
        niveau: level,
        extrait: book.excerpt,
        expressionsDifficiles: book.difficult,
      });
      patch(book.id, (b) => ({
        ...b,
        assessment: {
          ...r,
          level,
          excerpt: book.excerpt,
          difficult: book.difficult,
        },
      }));
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  const assessment = book?.assessment;
  return (
    <div className="routine-stack">
      <h2>Ma bibliothèque</h2>
      <form className="form-grid" onSubmit={add}>
        <label>
          Titre du livre
          <input
            value={title}
            required
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <Button type="submit" icon="plus">
          Ajouter le livre
        </Button>
      </form>
      {!!books.length && (
        <label>
          Livre en cours
          <select
            value={selected}
            onChange={(e) => {
              select(e.target.value);
              setFrom("");
              setTo("");
              fail("");
            }}
          >
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
      )}
      {book && (
        <>
          <form className="form-grid" onSubmit={pages}>
            <h3>Pages lues</h3>
            <div className="reading-pages">
              <label>
                De la page
                <input
                  type="number"
                  min="1"
                  required
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </label>
              <label>
                À la page
                <input
                  type="number"
                  min={Number(from) || 1}
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </label>
            </div>
            <Button type="submit" tone="secondary">
              Enregistrer les pages
            </Button>
          </form>
          {book.entries.length > 0 && (
            <details>
              <summary>Dernière page lue · {book.entries.at(-1).last}</summary>
              {book.entries.map((e, i) => (
                <p key={i}>
                  {e.date} · p. {e.first}–{e.last}
                </p>
              ))}
            </details>
          )}
          <label>
            Extrait du livre
            <textarea
              maxLength={6500}
              value={book.excerpt}
              onChange={(e) => {
                const v = e.target.value;
                patch(book.id, (b) => ({ ...b, excerpt: v }));
              }}
              placeholder="Copiez un passage représentatif pour évaluer son niveau."
            />
          </label>
          <label>
            Chunks que je ne comprends pas
            <textarea
              maxLength={2500}
              value={book.difficult}
              onChange={(e) => {
                const v = e.target.value;
                patch(book.id, (b) => ({ ...b, difficult: v }));
              }}
              placeholder="Une expression par ligne"
            />
          </label>
          {[
            ...new Set(
              book.difficult
                .split("\n")
                .map((x) => x.trim())
                .filter(Boolean),
            ),
          ].map((chunk) => (
            <Button
              key={chunk}
              tone="ghost"
              icon="cards"
              onClick={() =>
                openChunk({
                  front: chunk,
                  sourceAuthor: book.title,
                  context: book.excerpt,
                })
              }
            >
              Étudier · {chunk}
            </Button>
          ))}
          <Button disabled={busy || !book.excerpt.trim()} onClick={assess}>
            {busy ? "Analyse…" : "Ce livre me convient-il ?"}
          </Button>
          {assessment &&
            assessment.level === level &&
            assessment.excerpt === book.excerpt &&
            assessment.difficult === book.difficult && (
              <div className="sidebar-note">
                <strong>{assessment.verdict}</strong>
                <p lang="ar" dir="rtl">
                  {assessment.reasonAr}
                </p>
                <p>{assessment.tip}</p>
              </div>
            )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

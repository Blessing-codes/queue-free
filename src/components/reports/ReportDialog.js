"use client";

import { useEffect, useRef, useState } from "react";
import { places, getPlace } from "@/data/places";
import { useReports } from "@/context/ReportsContext";
import { LEVELS, LEVEL_ORDER, LEVEL_SYMBOLS } from "@/lib/queue";
import styles from "./ReportDialog.module.scss";

// The quick report: "How long is the queue?" with three big options.
// One tap on an option sends the report straight away (Design Document:
// one tap to open, one tap to choose, about five seconds).
//
// Uses the browser's built-in <dialog> element. showModal() gives us,
// for free: the dimmed background, keyboard focus kept inside the
// dialog, Escape to close, and focus returned to the button that
// opened it.
//
//   placeId – the place being reported, or null to show a place list first
//   onClose – called once the dialog has closed
export default function ReportDialog({ placeId, onClose }) {
  const dialogRef = useRef(null);
  const { addReport } = useReports();
  const [chosenPlaceId, setChosenPlaceId] = useState(placeId || "");
  // "choose" → "sending" → "thanks" (or "error", then choose again)
  const [step, setStep] = useState("choose");
  const [message, setMessage] = useState("");

  // Open as a modal as soon as this component appears on screen.
  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  // Always close through the dialog itself, so the browser can put
  // focus back. Its "close" event then calls onClose (see <dialog> below).
  function closeDialog() {
    dialogRef.current.close();
  }

  // Clicking the dimmed area outside the white box closes the dialog.
  // (The <dialog> element itself only receives the click when it lands
  // outside the inner content box.)
  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) closeDialog();
  }

  async function sendReport(level) {
    if (chosenPlaceId === "") {
      setMessage("Choose a place first.");
      return;
    }

    setStep("sending");
    setMessage("");
    try {
      await addReport(chosenPlaceId, level);
      setStep("thanks");
    } catch (error) {
      console.error(error);
      setMessage("Your report wasn't sent. Check your connection and try again.");
      setStep("error");
    }
  }

  const place = getPlace(chosenPlaceId);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="report-dialog-title"
    >
      <div className={styles.content}>
        {step === "thanks" ? (
          <div className={styles.thanks}>
            <span className={styles.thanksIcon} aria-hidden="true">✓</span>
            <h2 id="report-dialog-title">Thanks! Your report is live.</h2>
            <p className={styles.subtle}>
              Everyone checking {place.name} can see it now.
            </p>
            {/* autoFocus moves keyboard focus here, so screen readers announce the thanks. */}
            <button type="button" className={styles.primary} onClick={closeDialog} autoFocus>
              Done
            </button>
          </div>
        ) : (
          <>
            <h2 id="report-dialog-title" className={styles.title}>
              How long is the queue?
            </h2>

            {/* Fixed place: show its name. No place: let the user choose. */}
            {placeId ? (
              <p className={styles.subtle}>at {place.name}</p>
            ) : (
              <div className={styles.field}>
                <label htmlFor="dialog-place" className={styles.label}>
                  Where are you?
                </label>
                <select
                  id="dialog-place"
                  className={styles.select}
                  value={chosenPlaceId}
                  onChange={(event) => setChosenPlaceId(event.target.value)}
                >
                  <option value="">Choose a place</option>
                  {places.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={styles.options}>
              {LEVEL_ORDER.map((level) => (
                <button
                  key={level}
                  type="button"
                  className={styles.option}
                  onClick={() => sendReport(level)}
                  disabled={step === "sending"}
                >
                  <span className={`${styles.icon} ${styles[level]}`} aria-hidden="true">
                    {LEVEL_SYMBOLS[level]}
                  </span>
                  <span className={styles.optionText}>
                    <span className={styles.word}>{LEVELS[level].label}</span>
                    <span className={styles.range}>{LEVELS[level].range}</span>
                  </span>
                </button>
              ))}
            </div>

            <p role="status" className={styles.message}>
              {step === "sending" ? "Sending…" : message}
            </p>

            <button type="button" className={styles.secondary} onClick={closeDialog}>
              Cancel
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}

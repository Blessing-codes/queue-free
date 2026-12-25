"use client";

import { useState } from "react";
import { places } from "@/data/places";
import { useReports } from "@/context/ReportsContext";
import LevelPicker from "./LevelPicker";
import styles from "./NewReportForm.module.scss";

// CREATE: a simple form to report the queue at any place.
// (Stage 4 adds the one-tap "Report" sheet on each place card; this
// form stays as a way to report without opening a place.)
export default function NewReportForm() {
  const { addReport } = useReports();
  const [placeId, setPlaceId] = useState("");
  const [level, setLevel] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "success" | "error", text }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page

    // Check both answers before sending anything.
    if (placeId === "" || level === null) {
      setMessage({ type: "error", text: "Choose a place and how long the queue is." });
      return;
    }

    setIsSaving(true);
    setMessage(null);
    try {
      await addReport(placeId, level);
      setMessage({ type: "success", text: "Thanks! Your report is live." });
      setLevel(null); // ready for the next report
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: "Your report wasn't sent. Check your connection and try again.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.title}>Report a queue</h2>

      <div className={styles.field}>
        <label htmlFor="report-place" className={styles.label}>
          Where are you?
        </label>
        <select
          id="report-place"
          className={styles.select}
          value={placeId}
          onChange={(event) => setPlaceId(event.target.value)}
        >
          <option value="">Choose a place</option>
          {places.map((place) => (
            <option key={place.id} value={place.id}>
              {place.name}
            </option>
          ))}
        </select>
      </div>

      <LevelPicker
        name="new-report-level"
        value={level}
        onChange={setLevel}
        legend="How long is the queue?"
      />

      <button type="submit" className={styles.submit} disabled={isSaving}>
        {isSaving ? "Sending…" : "Send report"}
      </button>

      {/* role="status" makes screen readers read the message out. */}
      <p
        role="status"
        className={message?.type === "error" ? styles.error : styles.success}
      >
        {message?.text}
      </p>
    </form>
  );
}

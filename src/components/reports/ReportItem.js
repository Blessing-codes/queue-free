"use client";

import { useState } from "react";
import { getPlace } from "@/data/places";
import { useReports } from "@/context/ReportsContext";
import { getLevelFromMinutes } from "@/lib/queue";
import { formatTimeAgo } from "@/lib/time";
import StatusBadge from "@/components/places/StatusBadge";
import LevelPicker from "./LevelPicker";
import styles from "./ReportItem.module.scss";

// One of "my" reports, with Edit (UPDATE) and Delete (DELETE).
export default function ReportItem({ report, now }) {
  const { editReport, removeReport } = useReports();
  const [isEditing, setIsEditing] = useState(false);
  const [newLevel, setNewLevel] = useState(getLevelFromMinutes(report.waitMinutes));
  const [isBusy, setIsBusy] = useState(false);
  const [errorText, setErrorText] = useState("");

  const place = getPlace(report.placeId);
  // A report could point to a place that was removed from places.js.
  const placeName = place ? place.name : "Unknown place";
  const level = getLevelFromMinutes(report.waitMinutes);

  async function handleSave() {
    setIsBusy(true);
    setErrorText("");
    try {
      await editReport(report.id, newLevel);
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      setErrorText("Your change wasn't saved. Try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDelete() {
    // Ask first: deleting can't be undone.
    const confirmed = window.confirm(`Delete your report for ${placeName}?`);
    if (!confirmed) return;

    setIsBusy(true);
    setErrorText("");
    try {
      await removeReport(report.id);
      // No need to reset state: this item disappears from the list.
    } catch (error) {
      console.error(error);
      setErrorText("The report wasn't deleted. Try again.");
      setIsBusy(false);
    }
  }

  function handleCancel() {
    setNewLevel(level); // throw away the unsaved choice
    setIsEditing(false);
  }

  return (
    <li className={styles.item}>
      <div className={styles.summary}>
        <div>
          <h3 className={styles.placeName}>{placeName}</h3>
          <p className={styles.meta}>
            Reported {formatTimeAgo(report.createdAt, now)}
            {report.updatedAt && " · edited"}
          </p>
        </div>
        <StatusBadge level={level} />
      </div>

      {isEditing ? (
        <div className={styles.editor}>
          <LevelPicker
            name={`edit-level-${report.id}`}
            value={newLevel}
            onChange={setNewLevel}
            legend="How long was the queue?"
          />
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={handleSave} disabled={isBusy}>
              {isBusy ? "Saving…" : "Save"}
            </button>
            <button type="button" className={styles.secondary} onClick={handleCancel} disabled={isBusy}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => setIsEditing(true)}
            disabled={isBusy}
          >
            Edit<span className="visually-hidden"> report for {placeName}</span>
          </button>
          <button type="button" className={styles.secondary} onClick={handleDelete} disabled={isBusy}>
            Delete<span className="visually-hidden"> report for {placeName}</span>
          </button>
        </div>
      )}

      {errorText && (
        <p className={styles.error} role="alert">
          {errorText}
        </p>
      )}
    </li>
  );
}

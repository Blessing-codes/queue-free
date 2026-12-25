"use client";

// =============================================================
// ReportDialogContext: lets ANY "Report" button open the one
// quick-report dialog (on place cards, the dashboard top bar and
// the place details page) without passing functions through props.
// =============================================================

import { createContext, useContext, useState } from "react";
import ReportDialog from "@/components/reports/ReportDialog";

const ReportDialogContext = createContext(null);

export function ReportDialogProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [placeId, setPlaceId] = useState(null);
  // Counts how many times the dialog has opened. Used as the dialog's
  // React "key", so every opening starts fresh (no leftover choices).
  const [openCount, setOpenCount] = useState(0);

  // placeId: the place to report, or null to let the user choose one.
  function openReport(newPlaceId) {
    setPlaceId(newPlaceId);
    setOpenCount(openCount + 1);
    setIsOpen(true);
  }

  function closeReport() {
    setIsOpen(false);
  }

  return (
    <ReportDialogContext.Provider value={{ openReport }}>
      {children}
      {isOpen && <ReportDialog key={openCount} placeId={placeId} onClose={closeReport} />}
    </ReportDialogContext.Provider>
  );
}

export function useReportDialog() {
  const context = useContext(ReportDialogContext);
  if (context === null) {
    throw new Error("useReportDialog() must be used inside <ReportDialogProvider>.");
  }
  return context;
}

import Swal from "sweetalert2";
import type { Student } from "../../../types/StudentDataTypes";

export const sortStudentsByRoll = (students: Student[]): Student[] => {
  return [...students].sort((a, b) => {
    const rollA = parseInt(a.classRoll, 10) || 0;
    const rollB = parseInt(b.classRoll, 10) || 0;
    return rollA - rollB;
  });
};

export const formatStudentDOB = (dateOfBirth?: string): string => {
  if (!dateOfBirth) return "N/A";
  return new Date(dateOfBirth).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const openPrintDocument = (html: string): void => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    Swal.fire("ত্রুটি!", "পপ-আপ ব্লকার বন্ধ করুন।", "error");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
  printWindow.document.close();
};

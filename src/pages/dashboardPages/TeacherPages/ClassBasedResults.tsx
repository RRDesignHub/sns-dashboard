import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FaSearch,
  FaTrash,
  FaPrint,
  FaDownload,
  FaFilter,
  FaSchool,
  FaCalendarAlt,
  FaGraduationCap,
} from "react-icons/fa";
import { MdClass } from "react-icons/md";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import styles from "../../../styles/DashboardPages/CLassBasedResult.module.scss";
import Swal from "sweetalert2";
import type {
  ResultListItem,
  ResultFilters,
  AggregateResult,
} from "../../../types/ClassBasedResult";
import { getClassPrintHTML } from "./../../../components/DashboardComponents/ClassResultPDF";

const PRIMARY_CLASSES = new Set(["Play", "Nursery", "1", "2", "3", "4", "5"]);
const HIGHER_CLASSES = new Set(["6", "7", "8", "9", "10"]);

const getSectionByClass = (className: string): "primary" | "higher" | "" => {
  if (PRIMARY_CLASSES.has(className)) return "primary";
  if (HIGHER_CLASSES.has(className)) return "higher";
  return "";
};

const ClassBasedResults: React.FC = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<"regular" | "aggregate">("regular");
  const [aggregateResults, setAggregateResults] = useState<AggregateResult[]>(
    [],
  );
  const [isAggregateLoading, setIsAggregateLoading] = useState(false);
  // Filter states
  const [filters, setFilters] = useState<ResultFilters>({
    className: "",
    academicYear: new Date().getFullYear().toString(),
    examId: "",
    status: "",
  });

  const classes = [
    { id: "Play", name: "Play", dbValue: "Play" },
    { id: "Nursery", name: "Nursery", dbValue: "Nursery" },
    { id: "1", name: "Class 1", dbValue: "1" },
    { id: "2", name: "Class 2", dbValue: "2" },
    { id: "3", name: "Class 3", dbValue: "3" },
    { id: "4", name: "Class 4", dbValue: "4" },
    { id: "5", name: "Class 5", dbValue: "5" },
    { id: "6", name: "Class 6", dbValue: "6" },
    { id: "7", name: "Class 7", dbValue: "7" },
    { id: "8", name: "Class 8", dbValue: "8" },
    { id: "9", name: "Class 9", dbValue: "9" },
    { id: "10", name: "Class 10", dbValue: "10" },
  ];

  // When sending filter, use dbValue
  const handleFilterChange = (key: keyof ResultFilters, value: string) => {
    if (key === "className") {
      const selectedClass = classes.find(
        (c) => c.id === value || c.dbValue === value,
      );
      setFilters((prev) => ({
        ...prev,
        className: selectedClass?.dbValue || value,
        examId: "", // ক্লাস বদলালে আগের examId রিসেট
      }));
    } else if (key === "academicYear") {
      setFilters((prev) => ({
        ...prev,
        academicYear: value,
        examId: "", // শিক্ষাবর্ষ বদলালে আগের examId রিসেট
      }));
    } else {
      setFilters((prev) => ({ ...prev, [key]: value }));
    }

    if (viewMode === "aggregate") {
      setViewMode("regular");
      setAggregateResults([]);
    }
  };

  // Available academic years (last 5 years including current)
  const academicYears = ["2028", "2027", "2026", "2025", "2024", "2023"];

  // Available exams (fetched based on class)
  const { data: exams = [] } = useQuery({
    queryKey: ["exams", filters.className, filters.academicYear],
    queryFn: async () => {
      if (!filters.className || !filters.academicYear) return [];
      const targetSection = getSectionByClass(filters.className);

      const { data } = await axiosSecure.get("/api/exams/class", {
        params: {
          className: filters.className,
          academicYear: filters.academicYear,
          section: targetSection || undefined,
        },
      });

      const examList = Array.isArray(data?.data) ? data.data : [];

      // ক্লায়েন্ট সাইডেও নিশ্চিত করা: Play–5 হলে primary/semester, 6–10 হলে higher/yearly
      return examList.filter((exam: any) => {
        if (targetSection === "primary") {
          return exam.section === "primary" || exam.examType === "semester";
        }
        if (targetSection === "higher") {
          return exam.section === "higher" || exam.examType === "yearly";
        }
        return true;
      });
    },
    enabled: !!filters.className && !!filters.academicYear,
  });

  // Fetch results based on filters
  const {
    data: results = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["results", filters],
    queryFn: async () => {
      if (!filters.className || !filters.academicYear) return [];
      const { data } = await axiosSecure.get("/api/result/filter", {
        params: {
          className: filters.className,
          academicYear: filters.academicYear,
          examId: filters.examId || undefined,
          status: filters.status || undefined,
        },
      });
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!filters.className && !!filters.academicYear,
  });

  // Delete result mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosSecure.delete(`/api/result/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["results"] });
      Swal.fire("সফল!", "ফলাফল মুছে ফেলা হয়েছে", "success");
    },
    onError: (error: any) => {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "মুছতে ব্যর্থ হয়েছে",
        "error",
      );
    },
  });

  // Handle delete
  const handleDelete = (result: ResultListItem) => {
    const id = result._id;
    Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: `${result.studentName} এর ফলাফল মুছে যাবে!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#16a34a",
      confirmButtonText: "হ্যাঁ, মুছুন",
      cancelButtonText: "বাতিল করুন",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(id);
      }
    });
  };

  // -------------------print single stu result functions-------------------------
  const getPrintHTML = (result: any) => {
    const hasBehavioral =
      Boolean(result.behavioralData) &&
      (result.behavioralData?.attendance ||
        result.behavioralData?.meetings ||
        result.behavioralData?.fees ||
        result.behavioralData?.discipline);

    const attendanceMark = hasBehavioral
      ? Math.round(Number(result.behavioralData?.attendance?.marks ?? 0))
      : 0;
    const meetingMark = hasBehavioral
      ? Math.round(Number(result.behavioralData?.meetings?.marks ?? 0))
      : 0;
    const feeMark = hasBehavioral
      ? Math.round(Number(result.behavioralData?.fees?.marks ?? 0))
      : 0;
    const disciplineMark = hasBehavioral
      ? Math.round(Number(result.behavioralData?.discipline?.marks ?? 0))
      : 0;
    const totalBehavioral =
      hasBehavioral && result.behavioralData?.totalBehavioralMarks !== undefined
        ? Math.round(Number(result.behavioralData.totalBehavioralMarks))
        : attendanceMark + meetingMark + feeMark + disciplineMark;

    // Higher result if it has mcqMarks or practicalMarks or lacks behavioralData
    const isHigherResult =
      !hasBehavioral &&
      (result.subjectResults || []).some(
        (sub: any) =>
          Number(sub.mcqMarks ?? 0) > 0 ||
          Number(sub.practicalMarks ?? 0) > 0 ||
          sub.writtenMarks !== undefined,
      );

    const subjectRowsHTML = (result.subjectResults || [])
      .map((subject: any, idx: number) => {
        const subjectLabel = subject.nameBn || subject.name || "";

        if (isHigherResult) {
          const writtenMax = Number(
            subject.writtenMarks ??
              subject.academicMarks ??
              subject.totalMarks ??
              0,
          );
          const writtenObtained = Number(
            subject.obtainedWritten ?? subject.obtainedAcademic ?? 0,
          );
          const mcqMax = Number(subject.mcqMarks ?? 0);
          const mcqObtained = Number(subject.obtainedMcq ?? 0);
          const practicalMax = Number(subject.practicalMarks ?? 0);
          const practicalObtained = Number(subject.obtainedPractical ?? 0);
          const obtainedTotal =
            subject.obtainedTotal ??
            writtenObtained + mcqObtained + practicalObtained;

          return `
          <tr>
            <td>${idx + 1}</td>
            <td style="text-align: left; font-weight: bold;">${subjectLabel}</td>
            <td>${writtenObtained}/${writtenMax}</td>
            <td>${mcqObtained}/${mcqMax}</td>
            <td>${practicalObtained}/${practicalMax}</td>
            <td>${obtainedTotal}</td>
            <td style="font-weight: bold;">${subject.grade ?? "-"}</td>
            <td>${subject.gpa ?? "-"}</td>
          </tr>
        `;
        }

        // Primary setup (unchanged)
        const writtenMax =
          subject.writtenMarks !== undefined
            ? Number(subject.writtenMarks)
            : subject.academicMarks !== undefined
              ? Number(subject.academicMarks)
              : Number(subject.totalMarks ?? 0);
        const writtenObtained = Number(subject.obtainedAcademic ?? 0);

        return `
        <tr>
          <td>${idx + 1}</td>
          <td style="text-align: left; font-weight: bold;">${subjectLabel}</td>
          <td>${writtenObtained}/${writtenMax}</td>
          <td>${subject.obtainedTotal ?? 0}</td>
          <td>${subject.totalMarks ?? 0}</td>
          <td style="font-weight: bold;">${subject.grade ?? "-"}</td>
          <td>${subject.gpa ?? "-"}</td>
        </tr>
      `;
      })
      .join("");

    const subjectsHeaderHTML = isHigherResult
      ? `
      <tr>
        <th>#</th>
        <th>বিষয়</th>
        <th>লিখিত</th>
        <th>MCQ</th>
        <th>ব্যবহারিক</th>
        <th>মোট প্রাপ্ত</th>
        <th>গ্রেড</th>
        <th>জিপিএ</th>
      </tr>
    `
      : `
      <tr>
        <th>#</th>
        <th>বিষয়</th>
        <th>লিখিত</th>
        <th>মোট প্রাপ্ত</th>
        <th>মোট</th>
        <th>গ্রেড</th>
        <th>জিপিএ</th>
      </tr>
    `;

    const subjectsFooterHTML = isHigherResult
      ? `
      <tr style="background: #e0e0e0; font-weight: bold;">
        <td colspan="5">সর্বমোট</td>
        <td>${result.summary?.totalObtainedMarks ?? 0}</td>
        <td>${result.summary?.finalGrade ?? ""}</td>
        <td>${result.summary?.averageGPA ?? ""}</td>
      </tr>
    `
      : `
      <tr style="background: #e0e0e0; font-weight: bold;">
        <td colspan="3">সর্বমোট</td>
        <td>${result.summary?.totalObtainedMarks ?? 0}</td>
        <td>${result.summary?.totalMaxMarks ?? 0}</td>
        <td>${result.summary?.finalGrade ?? ""}</td>
        <td>${result.summary?.averageGPA ?? ""}</td>
      </tr>
    `;

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${result.studentSnapshot?.studentName || ""} - ফলাফল</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Nikosh', 'Siyam Rupali', 'Bangla', 'Noto Sans Bengali', Arial, sans-serif;
          background: white;
          font-size: 14px;
          position: relative;
        }

        /* Watermark Logo */
        .watermark {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.5; /* Low opacity for watermark */
          z-index: 0;
          pointer-events: none;
          width: 400px; /* Adjust size as needed */
        }

        .print-container {
          max-width: 100%;
          margin: 0 auto;
          background: transparent;
          position: relative;
          z-index: 1;
          padding: 15px;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        /* School Header with Logo */
        .school-header {
          display: flex;
          align-items: center;
          justify-content: center;
          border-bottom: 1px solid #000000b0;
          padding-bottom: 12px;
          margin-bottom: 20px;
          gap: 20px;
        }

        .header-logo {
          height: 80px; /* Matches the typical height of the 3 text lines */
          width: auto;
          object-fit: contain;
        }

        .header-text-content {
          text-align: center;
        }

        .school-name {
          font-size: 22px;
          font-weight: bold;
          color: #000;
        }

        .school-address {
          font-size: 12px;
          color: #333;
          margin-top: 4px;
        }

        .exam-info {
          font-size: 14px;
          font-weight: bold;
          margin-top: 8px;
          color: #000;
        }

        .section { margin-bottom: 20px; }
        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #000;
          border-left: 4px solid #000;
          padding-left: 10px;
          margin-bottom: 12px;
        }
        .info-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          background: #f5f5f5;
          padding: 12px;
          border: 1px solid #000;
        }
        .info-item { display: flex; align-items: center; font-size: 13px; }
        .info-label { font-weight: bold; width: 60px; color: #000; }
        .info-value { width: 120px; color: #000; }
        .behavioral-table { width: 100%; border-collapse: collapse; border: 2px solid #000000b0; }
        .behavioral-table td { border: 1px solid #000; padding: 10px 8px; }
        .subjects-table { width: 100%; border-collapse: collapse; border: 2px solid #000000b0; font-size: 12px; }
        .subjects-table th, .subjects-table td { border: 1px solid #000; padding: 8px 6px; text-align: center; }
        .subjects-table th { background: #e0e0e0; }
        .summary-section { margin-top: 15px; padding: 12px; border: 2px solid #000; background: #f5f5f5; }
        .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; text-align: center; }
        .result-status { text-align: center; margin-top: 12px; padding-top: 10px; border-top: 1px solid #000; font-weight: bold; }
        .signature-section { display: flex; justify-content: space-between; margin-top: 30px; }
        .signature-box { text-align: center; width: 150px; }
        .signature-line { border-top: 1px solid #000; margin-top: 40px; margin-bottom: 6px; }
        .school-seal { text-align: center; margin-top: 20px; }
        .seal { display: inline-block; border: 2px solid #000; border-radius: 50%; padding: 6px 16px; font-size: 10px; transform: rotate(-5deg); }
        .footer-note { text-align: center; margin-top: 15px; font-size: 9px; }

        @media print {
          body { -webkit-print-color-adjust: exact; }
          .watermark { opacity: 0.1; } /* Slightly darker for print visibility */
          @page { size: A4; margin: 10mm; }
        }
      </style>
    </head>
    <body>
      <img src="/logob.png" class="watermark" alt="watermark">

      <div class="print-container">
        <div>
          <div class="school-header">
            <img src="/logob.png" class="header-logo" alt="School Logo">
            <div class="header-text-content">
              <div class="school-name">শাহ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</div>
              <div class="school-address">১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম</div>
              <div class="exam-info">${result.examSnapshot?.name || ""} পরীক্ষার ফলাফল : ${result.academicYear || ""}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">শিক্ষার্থীর তথ্য</div>
            <div class="info-grid">
              <div class="info-item"><span class="info-label">নাম:</span><span class="info-value">${result.studentSnapshot?.studentName || ""}</span></div>
              <div class="info-item"><span class="info-label">শ্রেণি:</span><span class="info-value">${result.studentSnapshot?.className || result.className || ""}</span></div>
              <div class="info-item"><span class="info-label">রোল:</span><span class="info-value">${result.studentSnapshot?.classRoll || ""}</span></div>
              <div class="info-item"><span class="info-label">আইডি:</span><span class="info-value">${result.studentSnapshot?.studentId || ""}</span></div>
            </div>
          </div>

          ${
            hasBehavioral
              ? `
          <div class="section">
            <div class="section-title">আচরণগত মূল্যায়ন (সর্বোচ্চ 20 মার্ক)</div>
            <table class="behavioral-table">
              <tr>
                <td class="behavioral-label">📅 উপস্থিতি</td>
                <td class="behavioral-detail">${result.behavioralData?.attendance?.present ?? 0}/${result.behavioralData?.attendance?.total ?? 0} দিন</td>
                <td class="behavioral-value">${attendanceMark}/5</td>
                <td class="behavioral-label">👪 অভিভাবক সভা</td>
                <td class="behavioral-detail">${result.behavioralData?.meetings?.attended ?? 0}/${result.behavioralData?.meetings?.total ?? 0} টি</td>
                <td class="behavioral-value">${meetingMark}/5</td>
              </tr>
              <tr>
                <td class="behavioral-label">💰 ফি প্রদান</td>
                <td class="behavioral-detail">${result.behavioralData?.fees?.paid ?? 0}/${result.behavioralData?.fees?.total ?? 0} মাস</td>
                <td class="behavioral-value">${feeMark}/5</td>
                <td class="behavioral-label">🎯 শৃঙ্খলা</td>
                <td class="behavioral-detail">-</td>
                <td class="behavioral-value">${disciplineMark}/5</td>
              </tr>
              <tr>
                <td colspan="4" style="text-align: right; padding-right: 15px; font-weight: bold;">মোট আচরণগত মার্ক:</td>
                <td colspan="2" style="text-align: center; font-weight: bold;">${totalBehavioral}/20</td>
              </tr>
            </table>
          </div>
          `
              : ""
          }

          <div class="section">
            <div class="section-title">বিষয়ভিত্তিক ফলাফল</div>
            <table class="subjects-table">
              <thead>
                ${subjectsHeaderHTML}
              </thead>
              <tbody>
                ${subjectRowsHTML}
              </tbody>
              <tfoot>
                ${subjectsFooterHTML}
              </tfoot>
            </table>
          </div>

          <div class="summary-section">
            <div class="summary-grid">
              <div class="summary-item">
                <span class="summary-label">মোট প্রাপ্ত :</span>
                <span class="summary-value">${result.summary?.totalObtainedMarks ?? 0}/${result.summary?.totalMaxMarks ?? 0}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">শতকরা হার :</span>
                <span class="summary-value">${result.summary?.overallPercentage ?? 0}%</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">চূড়ান্ত গ্রেড :</span>
                <span class="summary-value">${result.summary?.finalGrade ?? ""}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">গড় জিপিএ :</span>
                <span class="summary-value">${result.summary?.averageGPA ?? ""}</span>
              </div>
            </div>
            <div class="result-status">ফলাফল: ${result.summary?.isPassed ? "পাস" : "ফেল"}</div>
          </div>
        </div>

        <div>
          <div class="signature-section">
            <div class="signature-box"><div class="signature-line"></div><div class="signature-title">শ্রেণি শিক্ষক</div></div>
            <div class="signature-box"><div class="signature-line"></div><div class="signature-title">অভিভাবক</div></div>
            <div class="signature-box"><div class="signature-line"></div><div class="signature-title">প্রধান শিক্ষক</div></div>
          </div>
          <div class="school-seal"><div class="seal">প্রাতিষ্ঠানিক সিল</div></div>
          <div class="footer-note">এই ফলাফল কম্পিউটার জেনারেটেড, স্বাক্ষর ব্যতীত বৈধ নয়।</div>
        </div>
      </div>
    </body>
    </html>
  `;
  };
  const handlePrintPreview = async (result: ResultListItem) => {
    try {
      const { data } = await axiosSecure.get(`/api/result/${result._id}`);
      const fullResult = data.data;

      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        Swal.fire(
          "ত্রুটি!",
          "পপ-আপ ব্লকার সক্রিয় আছে। দয়া করে পপ-আপ ব্লকার বন্ধ করুন।",
          "error",
        );
        return;
      }

      printWindow.document.write(getPrintHTML(fullResult));
      printWindow.document.close();

      printWindow.onload = () => {
        printWindow.print();
        printWindow.onafterprint = () => printWindow.close();
      };
    } catch (error) {
      console.error("Print error:", error);
      Swal.fire("ত্রুটি!", "প্রিন্ট করতে ব্যর্থ হয়েছে", "error");
    }
  };

  // -------------------print class based results functions-------------------------

  // Export বাটনে ক্লিক করলে PDF প্রিন্ট হবে
  const handleExportPDF = () => {
    if (!results.length) {
      Swal.fire("সতর্কতা!", "কোন ফলাফল নেই", "warning");
      return;
    }
    if (viewMode === "aggregate") {
      // ⏭️ Will implement in Step 3
      Swal.fire("আসছে", "সামগ্রিক ফলাফলের PDF শীঘ্রই আসছে", "info");
      return;
    }

    // Existing regular class-wide print
    if (!results.length) {
      Swal.fire("সতর্কতা!", "কোন ফলাফল নেই", "warning");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      const htmlContent = getClassPrintHTML(results, filters);
      printWindow.document.write(htmlContent);
      printWindow.document.close();

      // Wait for styles/images to load before printing
      printWindow.onload = () => {
        printWindow.print();
        // Optional: printWindow.close();
      };
    }
  };

  // ✅ Fetch aggregate results
  const handleShowAggregate = async () => {
    if (!filters.className || !filters.academicYear) {
      Swal.fire("সতর্কতা!", "শ্রেণি এবং শিক্ষাবর্ষ নির্বাচন করুন", "warning");
      return;
    }

    setIsAggregateLoading(true);
    try {
      const { data } = await axiosSecure.get("/api/result/aggregate/class", {
        params: {
          className: filters.className,
          academicYear: filters.academicYear,
        },
      });

      if (!data.data || data.data.length === 0) {
        setAggregateResults([]);
        setViewMode("aggregate");
        Swal.fire(
          "তথ্য নেই",
          "এই ক্লাসের কোনো শিক্ষার্থীর সম্পূর্ণ ৪ সেমিস্টার রেজাল্ট নেই।",
          "info",
        );
        return;
      }

      setAggregateResults(data.data);
      setViewMode("aggregate");
    } catch (error: any) {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "সামগ্রিক ফলাফল আনতে ব্যর্থ",
        "error",
      );
    } finally {
      setIsAggregateLoading(false);
    }
  };

  // ✅ Aggregate Result Print Function (A4 Layout)
  const handlePrintAggregate = (agg: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      Swal.fire("ত্রুটি!", "পপ-আপ ব্লকার বন্ধ করুন।", "error");
      return;
    }

    const isPrimary = ["Play", "Nursery", "1", "2", "3", "4", "5"].includes(
      agg.studentSnapshot.className,
    );

    // ১. বিহেভিওরাল টেবিল HTML (শুধুমাত্র প্রাইমারির জন্য)
    let behavioralTableHtml = "";
    if (isPrimary && agg.behavioralTableData) {
      const behavioralRows = agg.behavioralTableData
        .map(
          (b: any) => `
        <tr>
          <td>${b.semesterName}</td>
          <td>${b.attendance}</td>
          <td>${b.meetings}</td>
          <td>${b.fees}</td>
          <td>${b.discipline}</td>
          <td style="font-weight: bold;">${b.total}</td>
        </tr>
      `,
        )
        .join("");

      behavioralTableHtml = `
        <div class="section-title">আচরণগত মূল্যায়ন (৪ সেমিস্টার)</div>
        <table class="data-table">
          <thead>
            <tr>
              <th>সেমিস্টার</th>
              <th>উপস্থিতি (5)</th>
              <th>অভিভাবক সভা (5)</th>
              <th>ফি প্রদান (5)</th>
              <th>শৃঙ্খলা (5)</th>
              <th>মোট (20)</th>
            </tr>
          </thead>
          <tbody>${behavioralRows}</tbody>
        </table>
      `;
    }

    // ২. সাবজেক্ট টেবিল HTML
    const subjectRows = agg.subjectResults
      .map((sub: any) => {
        // ৪ সেমিস্টারের নম্বরগুলো (যদি কোনো সেমিস্টার বাদ থাকে তবে ০ বা ফাঁকা দেখাবে)
        const sem1 = sub.semesterMarks[0] !== null ? sub.semesterMarks[0] : "-";
        const sem2 = sub.semesterMarks[1] !== null ? sub.semesterMarks[1] : "-";
        const sem3 = sub.semesterMarks[2] !== null ? sub.semesterMarks[2] : "-";
        const sem4 = sub.semesterMarks[3] !== null ? sub.semesterMarks[3] : "-";

        return `
        <tr>
          <td style="text-align: left;">${sub.nameBn} (${sub.totalMarks})</td>
          
          <td>${sem1}</td>
          <td>${sem2}</td>
          <td>${sem3}</td>
          <td>${sem4}</td>
          <td style="font-weight: bold;">${sub.averageMarks}</td>
          <td style="font-weight: bold;">${sub.grade}</td>
          <td>${sub.gpa}</td>
        </tr>
      `;
      })
      .join("");

    // ৩. সম্পূর্ণ HTML লেআউট
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Final Result - ${agg.studentSnapshot.studentName}</title>
        <style>
          @page { size: A4 portrait; margin: 10mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Nikosh', 'Siyam Rupali', Arial, sans-serif; 
            background: white; 
            color: #000;
            position: relative;
            font-size: 12px;
          }

          /* Watermark */
          .watermark {
            position: fixed;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.1;
            z-index: -1;
            width: 400px;
          }

          /* Header */
          .header {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            border-bottom: 2px solid #166534;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          .header-logo { height: 60px; }
          .header-text { text-align: center; }
          .header-text h1 { font-size: 20px; font-weight: bold; color: #166534; }
          .header-text p { font-size: 12px; color: #555; margin-top: 2px; }
          
          /* Title Badge */
          .title-badge {
            background: #166534;
            color: white;
            text-align: center;
            padding: 4px 20px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: bold;
            width: fit-content;
            margin: 0 auto 15px auto;
          }

          /* Student Info Grid */
          .info-grid {
            display: flex;
            justify-content: space-between;
            background: #f0fdf4;
            padding: 10px 15px;
            border: 1px solid #166534;
            border-radius: 6px;
            margin-bottom: 15px;
            font-size: 13px;
          }
          .info-item { display: flex; flex-direction: column; gap: 2px; }
          .info-label { font-weight: bold; color: #166534; font-size: 11px; }
          .info-value { font-weight: bold; font-size: 14px; }

          /* Section Title */
          .section-title {
            font-size: 14px;
            font-weight: bold;
            color: #166534;
            margin: 15px 0 8px 0;
            border-left: 4px solid #166534;
            padding-left: 8px;
          }

          /* Tables */
          .data-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
          .data-table th, .data-table td {
            border: 1px solid #000;
            padding: 6px 4px;
            text-align: center;
            font-size: 12px;
          }
          .data-table th { background-color: #e0e0e0; font-weight: bold; }

          /* Summary Box */
          .summary-box {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            background: #f9f9f9;
            border: 2px solid #166534;
            border-radius: 6px;
            padding: 12px;
            margin-top: 15px;
            text-align: center;
          }
          .summary-item { display: flex; flex-direction: column; gap: 4px; }
          .summary-label { font-size: 11px; color: #555; font-weight: bold; }
          .summary-value { font-size: 16px; font-weight: bold; color: #166534; }

          /* Signatures */
          .signatures {
            position: absolute;
            bottom: -100px; /* নিচ থেকে দূরত্ব */
            left: 0;
            right: 0;
            display: flex;
            justify-content: space-between;
            padding: 0 40px; 
          }
          .sig-box { text-align: center; width: 150px; }
          .sig-line { border-top: 1px solid #000; margin-bottom: 5px; }
          .sig-text { font-size: 12px; font-weight: bold; }
        </style>
      </head>
      <body>
        <img src="/logob.png" class="watermark" alt="Watermark" />

        <!-- Header -->
        <div class="header">
          <img src="/logob.png" class="header-logo" alt="Logo" />
          <div class="header-text">
            <h1>Shah Neyamat (RH:) KG & High School</h1>
            <p>Karnaphuli, Chattogram || ESTD: 2004</p>
            <p style="font-weight: bold; color: #000; margin-top: 4px;">চূড়ান্ত মূল্যায়ন ফলাফল : ${filters.academicYear}</p>
          </div>
        </div>

        

        <!-- Student Info -->
        <div class="info-grid">
          <div class="info-item"><span class="info-label">শিক্ষার্থীর নাম</span><span class="info-value">${agg.studentSnapshot.studentName}</span></div>
          <div class="info-item"><span class="info-label">শ্রেণি</span><span class="info-value">${agg.studentSnapshot.className}</span></div>
          <div class="info-item"><span class="info-label">রোল</span><span class="info-value">${agg.studentSnapshot.classRoll}</span></div>
          <div class="info-item"><span class="info-label">শিক্ষার্থী আইডি</span><span class="info-value">${agg.studentSnapshot.studentId}</span></div>
        </div>

        <!-- Behavioral Table (Only Primary) -->
        ${behavioralTableHtml}

        <!-- Subject Result Table -->
        <div class="section-title">বিষয়ভিত্তিক ফলাফল (৪ সেমিস্টারের গড়)</div>
        <table class="data-table">
          <thead>
            <tr>
              <th style="text-align: left;">বিষয়ের নাম(মোট নম্বর)</th>
              <th>১ম সেমিস্টার</th>
              <th>২য় সেমিস্টার</th>
              <th>৩য় সেমিস্টার</th>
              <th>৪র্থ সেমিস্টার</th>
              <th>গড় নম্বর</th>
              <th>গ্রেড</th>
              <th>জিপিএ</th>
            </tr>
          </thead>
          <tbody>
            ${subjectRows}
          </tbody>
        </table>

        <!-- Summary -->
        <div class="summary-box">
          <div class="summary-item">
            <span class="summary-label">মোট প্রাপ্ত (গড়)</span>
            <span class="summary-value">${agg.summary.totalObtained} / ${agg.summary.totalMax}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">শতকরা হার</span>
            <span class="summary-value">${agg.summary.overallPercentage}%</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">গড় জিপিএ</span>
            <span class="summary-value">${agg.summary.averageGPA}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">চূড়ান্ত গ্রেড</span>
            <span class="summary-value">${agg.summary.finalGrade}</span>
          </div>
        </div>

        <!-- Signatures -->
        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">শ্রেণি শিক্ষক</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">অভিভাবক</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">প্রধান শিক্ষক</div>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  // ✅ Switch back to regular view
  const handleShowRegular = () => {
    setViewMode("regular");
    refetch();
  };
  return (
    <>
      <div className={styles.classBasedResults}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <FaGraduationCap />
            </div>
            <div>
              <h1 className={styles.pageTitle}>শ্রেণিভিত্তিক ফলাফল</h1>
              <p className={styles.pageSubtitle}>
                ক্লাস এবং শিক্ষাবর্ষ অনুযায়ী ফলাফল দেখুন ও ব্যবস্থাপনা করুন
              </p>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className={styles.filterSection}>
          <div className={styles.filterCard}>
            <h3 className={styles.filterTitle}>
              <FaFilter /> ফিল্টার
            </h3>

            <div className={styles.filterGrid}>
              {/* Class Filter */}
              <div className={styles.filterGroup}>
                <label>
                  <MdClass /> শ্রেণি <span>*</span>
                </label>
                <select
                  value={filters.className}
                  onChange={(e) =>
                    handleFilterChange("className", e.target.value)
                  }
                  className={styles.filterSelect}
                  required
                >
                  <option value="">-- শ্রেণি নির্বাচন করুন --</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.dbValue}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Academic Year Filter */}
              <div className={styles.filterGroup}>
                <label>
                  <FaCalendarAlt /> শিক্ষাবর্ষ <span>*</span>
                </label>
                <select
                  value={filters.academicYear}
                  onChange={(e) =>
                    handleFilterChange("academicYear", e.target.value)
                  }
                  className={styles.filterSelect}
                >
                  {academicYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              {/* Exam Filter (optional) */}
              {filters.className && exams.length > 0 && (
                <div className={styles.filterGroup}>
                  <label>
                    <FaSchool /> পরীক্ষা
                  </label>
                  <select
                    value={filters.examId}
                    onChange={(e) =>
                      handleFilterChange("examId", e.target.value)
                    }
                    className={styles.filterSelect}
                  >
                    <option value="">-- সব পরীক্ষা --</option>
                    {exams.map((exam: any) => (
                      <option key={exam._id} value={exam._id}>
                        {exam.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Action Buttons */}

            <div className={styles.filterActions}>
              <button
                className={styles.searchBtn}
                onClick={handleShowRegular}
                disabled={!filters.className || !filters.academicYear}
              >
                <FaSearch /> ফলাফল দেখুন
              </button>

              {/* ✅ NEW: Final Evaluation Button (Only for Primary Classes) */}
              {["Play", "Nursery", "1", "2", "3", "4", "5"].includes(
                filters.className,
              ) && (
                <button
                  className={styles.aggregateBtn}
                  onClick={handleShowAggregate}
                  disabled={
                    !filters.className ||
                    !filters.academicYear ||
                    isAggregateLoading
                  }
                >
                  <FaGraduationCap />
                  {isAggregateLoading ? "লোড হচ্ছে..." : "চূড়ান্ত মূল্যায়ন"}
                </button>
              )}

              {((viewMode === "regular" && results.length > 0) ||
                (viewMode === "aggregate" && aggregateResults.length > 0)) && (
                <button className={styles.exportBtn} onClick={handleExportPDF}>
                  <FaDownload /> PDF প্রিন্ট
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results Section */}
        {filters.className && filters.academicYear && (
          <div className={styles.resultsSection}>
            {viewMode === "aggregate" ? (
              // ============ AGGREGATE VIEW ============
              <>
                <div className={styles.resultsHeader}>
                  <h3>
                    চূড়ান্ত মূল্যায়ন (৪ সেমিস্টারের গড়) - শ্রেণি:{" "}
                    {filters.className}
                    <span className={styles.resultCount}>
                      {aggregateResults.length} জন শিক্ষার্থী
                    </span>
                  </h3>
                  <p className={styles.examInfo}>
                    {filters.academicYear} শিক্ষাবর্ষ
                  </p>
                </div>

                {isAggregateLoading ? (
                  <div className={styles.loading}>লোড হচ্ছে...</div>
                ) : aggregateResults.length === 0 ? (
                  <div className={styles.emptyState}>
                    <FaGraduationCap />
                    <p>কোন সামগ্রিক ফলাফল পাওয়া যায়নি</p>
                    <p className={styles.emptyHint}>
                      কমপক্ষে ৪টি সেমিস্টার রেজাল্ট থাকতে হবে
                    </p>
                  </div>
                ) : (
                  <div className={styles.tableContainer}>
                    <div className={styles.tableWrapper}>
                      <table className={styles.resultTable}>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>শিক্ষার্থীর নাম</th>
                            <th>রোল</th>
                            <th>মোট প্রাপ্ত (গড়)</th>
                            <th>শতকরা</th>
                            <th>গ্রেড</th>
                            <th>জিপিএ</th>
                            <th>অবস্থান</th>
                            <th>অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody>
                          {aggregateResults.map((agg, idx) => {
                            let positionDisplay = "";
                            if (agg.summary.finalGrade === "F") {
                              positionDisplay = "ফেল";
                            } else if (agg.position === 1) {
                              positionDisplay = "🥇 ১ম";
                            } else if (agg.position === 2) {
                              positionDisplay = "🥈 ২য়";
                            } else if (agg.position === 3) {
                              positionDisplay = "🥉 ৩য়";
                            } else {
                              positionDisplay = `${agg.position} তম`;
                            }

                            return (
                              <tr
                                key={agg.studentId}
                                className={styles.resultRow}
                              >
                                <td className={styles.slNo}>{idx + 1}</td>
                                <td className={styles.studentName}>
                                  {agg.studentSnapshot.studentName}
                                </td>
                                <td className={styles.roll}>
                                  {agg.studentSnapshot.classRoll}
                                </td>
                                <td className={styles.semesterCell}>
                                  {agg.semesterCount} টি
                                </td>
                                <td className={styles.marks}>
                                  {agg.summary.totalObtained}/
                                  {agg.summary.totalMax}
                                </td>
                                <td className={styles.percentage}>
                                  {agg.summary.overallPercentage}%
                                </td>
                                <td className={styles.grade}>
                                  <span
                                    className={`${styles.gradeBadge} ${
                                      agg.summary.finalGrade === "F"
                                        ? styles.fail
                                        : styles.pass
                                    }`}
                                  >
                                    {agg.summary.finalGrade}
                                  </span>
                                </td>
                                <td className={styles.gpa}>
                                  {agg.summary.averageGPA}
                                </td>
                                <td className={styles.position}>
                                  <span
                                    className={
                                      agg.summary.finalGrade === "F"
                                        ? styles.failedPosition
                                        : styles.passedPosition
                                    }
                                  >
                                    {positionDisplay}
                                  </span>
                                </td>
                                <td className={styles.actions}>
                                  <div className={styles.actionButtons}>
                                    <button
                                      className={styles.printBtn}
                                      onClick={() => handlePrintAggregate(agg)}
                                      title="ফাইনাল রেজাল্ট প্রিন্ট"
                                    >
                                      <FaPrint />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            ) : (
              // ============ REGULAR VIEW (existing) ============
              <>
                <div className={styles.resultsHeader}>
                  <h3>
                    শ্রেণি : {filters.className}
                    <span className={styles.resultCount}>
                      {results.length} জন শিক্ষার্থী
                    </span>
                  </h3>
                  {results.length > 0 && (
                    <p className={styles.examInfo}>
                      {results[0]?.examName} পরীক্ষা: {filters.academicYear}
                    </p>
                  )}
                </div>

                {isLoading ? (
                  <div className={styles.loading}>লোড হচ্ছে...</div>
                ) : results.length === 0 ? (
                  <div className={styles.emptyState}>
                    <FaGraduationCap />
                    <p>কোন ফলাফল পাওয়া যায়নি</p>
                    <p className={styles.emptyHint}>
                      {!filters.className
                        ? "দয়া করে একটি ক্লাস নির্বাচন করুন"
                        : "এই ক্লাসের জন্য এখনো কোন ফলাফল তৈরি করা হয়নি"}
                    </p>
                  </div>
                ) : (
                  <div className={styles.tableContainer}>
                    <div className={styles.tableWrapper}>
                      <table className={styles.resultTable}>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>শিক্ষার্থীর নাম</th>
                            <th>রোল</th>
                            <th>প্রাপ্ত নম্বর</th>
                            <th>শতকরা</th>
                            <th>গ্রেড</th>
                            <th>জিপিএ</th>
                            <th>অবস্থান</th>
                            <th>স্ট্যাটাস</th>
                            <th>অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.map(
                            (result: ResultListItem, idx: number) => {
                              let positionDisplay = "";
                              if (result.isFailed || result.grade === "F") {
                                positionDisplay = "ফেল";
                              } else if (result.position === 1) {
                                positionDisplay = "🥇 ১ম";
                              } else if (result.position === 2) {
                                positionDisplay = "🥈 ২য়";
                              } else if (result.position === 3) {
                                positionDisplay = "🥉 ৩য়";
                              } else {
                                positionDisplay = `${result.position} তম`;
                              }

                              return (
                                <tr
                                  key={result._id}
                                  className={styles.resultRow}
                                >
                                  <td className={styles.slNo}>{idx + 1}</td>
                                  <td className={styles.studentName}>
                                    {result.studentName}
                                  </td>
                                  <td className={styles.roll}>
                                    {result.studentRoll}
                                  </td>
                                  <td className={styles.marks}>
                                    {result.totalObtained}/{result.totalMax}
                                  </td>
                                  <td className={styles.percentage}>
                                    {result.percentage}%
                                  </td>
                                  <td className={styles.grade}>
                                    <span
                                      className={`${styles.gradeBadge} ${
                                        result.grade === "F"
                                          ? styles.fail
                                          : styles.pass
                                      }`}
                                    >
                                      {result.grade}
                                    </span>
                                  </td>
                                  <td className={styles.gpa}>{result.gpa}</td>
                                  <td className={styles.position}>
                                    <span
                                      className={
                                        result.grade === "F"
                                          ? styles.failedPosition
                                          : styles.passedPosition
                                      }
                                    >
                                      {positionDisplay}
                                    </span>
                                  </td>
                                  <td className={styles.status}>
                                    <span
                                      className={`${styles.statusBadge} ${
                                        result.status === "published"
                                          ? styles.published
                                          : styles.draft
                                      }`}
                                    >
                                      {result.status === "published"
                                        ? "প্রকাশিত"
                                        : "ড্রাফট"}
                                    </span>
                                  </td>
                                  <td className={styles.actions}>
                                    <div className={styles.actionButtons}>
                                      <button
                                        className={styles.printBtn}
                                        onClick={() =>
                                          handlePrintPreview(result)
                                        }
                                        title="প্রিন্ট প্রিভিউ"
                                      >
                                        <FaPrint />
                                      </button>
                                      <button
                                        className={styles.deleteBtn}
                                        onClick={() => handleDelete(result)}
                                        title="মুছে ফেলুন"
                                      >
                                        <FaTrash />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            },
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};
export default ClassBasedResults;

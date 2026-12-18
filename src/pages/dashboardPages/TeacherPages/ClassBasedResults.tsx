import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FaGraduationCap } from "react-icons/fa";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import styles from "../../../styles/DashboardPages/CLassBasedResult.module.scss";
import Swal from "sweetalert2";
import type {
  ResultListItem,
  ResultFilters,
  AggregateResult,
} from "../../../types/ClassBasedResult";
import { getClassPrintHTML } from "../../../components/DashboardComponents/ResultAllComponents/ClassResultPDF";

// Import our new modular components
import ResultFiltersSection from "../../../components/DashboardComponents/ResultAllComponents/ResultFilter";
import RegularResultTable from "../../../components/DashboardComponents/ResultAllComponents/RegularResultTable";
import AggregateResultTable from "../../../components/DashboardComponents/ResultAllComponents/AggregateResultTable";
import {
  generateSingleAggregateHTML,
  generateAllAggregateHTML,
  getPrintHTML,
} from "../../../components/DashboardComponents/ResultAllComponents/PrintUtilities";

const ClassBasedResults: React.FC = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<"regular" | "aggregate">("regular");
  const [aggregateResults, setAggregateResults] = useState<AggregateResult[]>(
    [],
  );
  const [isAggregateLoading, setIsAggregateLoading] = useState(false);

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
  const academicYears = ["2028", "2027", "2026", "2025", "2024", "2023"];

  // Fetch Exams
  const { data: exams = [] } = useQuery({
    queryKey: ["exams", filters.className, filters.academicYear],
    queryFn: async () => {
      if (!filters.className || !filters.academicYear) return [];
      const isPrimary = ["Play", "Nursery", "1", "2", "3", "4", "5"].includes(
        filters.className,
      );
      const { data } = await axiosSecure.get("/api/exams/class", {
        params: {
          className: filters.className,
          academicYear: filters.academicYear,
          section: isPrimary ? "primary" : "higher",
        },
      });
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!filters.className && !!filters.academicYear,
  });

  // Fetch Regular Results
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
    enabled:
      !!filters.className && !!filters.academicYear && viewMode === "regular",
  });

  // Delete Result
  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      (await axiosSecure.delete(`/api/result/${id}`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["results"] });
      Swal.fire("সফল!", "ফলাফল মুছে ফেলা হয়েছে", "success");
    },
  });

  // Handlers
  const handleDelete = (result: ResultListItem) => {
    Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: `${result.studentName} এর ফলাফল মুছে যাবে!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, মুছুন",
      cancelButtonText: "বাতিল করুন",
      confirmButtonColor: "#dc2626",
    }).then((res) => {
      if (res.isConfirmed) deleteMutation.mutate(result._id);
    });
  };

  const handleShowAggregate = async () => {
    if (!filters.className || !filters.academicYear) return;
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
        Swal.fire("তথ্য নেই", "কমপক্ষে ৪টি সেমিস্টার রেজাল্ট নেই।", "info");
      } else {
        setAggregateResults(data.data);
        setViewMode("aggregate");
      }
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

  const handleShowRegular = () => {
    setViewMode("regular");
    refetch();
  };

  // Print Handlers
  const handlePrintSingleRegular = async (result: ResultListItem) => {
    try {
      const { data } = await axiosSecure.get(`/api/result/${result._id}`);
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(getPrintHTML(data.data));
        printWindow.document.close();
        printWindow.onload = () => printWindow.print();
      }
    } catch (error) {
      Swal.fire("ত্রুটি!", "প্রিন্ট করতে ব্যর্থ হয়েছে", "error");
    }
  };

  const handlePrintAggregate = (agg: AggregateResult) => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(
        generateSingleAggregateHTML(agg, filters.academicYear),
      );
      printWindow.document.close();
      printWindow.onload = () => printWindow.print();
    }
  };

  // all students results marksheet table
  const handleExportPDF = () => {
    if (viewMode === "aggregate") {
      if (aggregateResults.length === 0) {
        Swal.fire("সতর্কতা!", "প্রিন্ট করার জন্য কোনো ফলাফল নেই।", "warning");
        return;
      }

      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(
          generateAllAggregateHTML(aggregateResults, filters),
        );
        printWindow.document.close();
        printWindow.onload = () => printWindow.print();
      }
      return;
    }

    // ✅ রেগুলার ভিউ হলে আগের মতোই ক্লাস রেজাল্ট প্রিন্ট হবে
    if (results.length === 0) {
      Swal.fire("সতর্কতা!", "প্রিন্ট করার জন্য কোনো ফলাফল নেই।", "warning");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(getClassPrintHTML(results, filters));
      printWindow.document.close();
      printWindow.onload = () => printWindow.print();
    }
  };

  return (
    <div className={styles.classBasedResults}>
      {/* Header */}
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

      {/* Modular Filter Component */}
      <ResultFiltersSection
        filters={filters}
        setFilters={setFilters}
        exams={exams}
        classes={classes}
        academicYears={academicYears}
        viewMode={viewMode}
        isAggregateLoading={isAggregateLoading}
        hasData={results.length > 0 || aggregateResults.length > 0}
        onSearchRegular={handleShowRegular}
        onShowAggregate={handleShowAggregate}
        onExportPDF={handleExportPDF}
      />

      {/* Results Section */}
      {filters.className && filters.academicYear && (
        <div className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <h3>
              {viewMode === "aggregate"
                ? `চূড়ান্ত মূল্যায়ন (৪ সেমিস্টারের গড়) - শ্রেণি: ${filters.className}`
                : `শ্রেণি : ${filters.className}`}
              <span className={styles.resultCount}>
                {viewMode === "aggregate"
                  ? aggregateResults.length
                  : results.length}{" "}
                জন শিক্ষার্থী
              </span>
            </h3>
            <p className={styles.examInfo}>{filters.academicYear} শিক্ষাবর্ষ</p>
          </div>

          {viewMode === "regular" ? (
            <RegularResultTable
              results={results}
              isLoading={isLoading}
              onPrint={handlePrintSingleRegular}
              onDelete={handleDelete}
            />
          ) : (
            <AggregateResultTable
              aggregateResults={aggregateResults}
              onPrint={handlePrintAggregate}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ClassBasedResults;

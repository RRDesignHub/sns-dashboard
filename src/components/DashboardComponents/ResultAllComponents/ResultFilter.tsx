import React from "react";
import {
  FaSearch,
  FaFilter,
  FaGraduationCap,
  FaDownload,
  FaCalendarAlt,
  FaSchool,
} from "react-icons/fa";
import { MdClass } from "react-icons/md";
import styles from "../../../styles/DashboardPages/CLassBasedResult.module.scss";
import type { ResultFilters } from "../../../types/ClassBasedResult";

interface Props {
  filters: ResultFilters;
  setFilters: React.Dispatch<React.SetStateAction<ResultFilters>>;
  exams: any[];
  classes: any[];
  academicYears: string[];
  viewMode: "regular" | "aggregate";
  isAggregateLoading: boolean;
  hasData: boolean;
  onSearchRegular: () => void;
  onShowAggregate: () => void;
  onExportPDF: () => void;
}

const ResultFiltersSection: React.FC<Props> = ({
  filters,
  setFilters,
  exams,
  classes,
  academicYears,
  viewMode,
  isAggregateLoading,
  hasData,
  onSearchRegular,
  onShowAggregate,
  onExportPDF,
}) => {
  const handleFilterChange = (key: keyof ResultFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "className" || key === "academicYear" ? { examId: "" } : {}),
    }));
  };

  return (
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
              onChange={(e) => handleFilterChange("className", e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">-- শ্রেণি নির্বাচন করুন --</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.dbValue}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>
          {/* Year Filter */}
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
          {/* Exam Filter */}
          {filters.className && exams.length > 0 && (
            <div className={styles.filterGroup}>
              <label>
                <FaSchool /> পরীক্ষা
              </label>
              <select
                value={filters.examId}
                onChange={(e) => handleFilterChange("examId", e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">-- সব পরীক্ষা --</option>
                {exams.map((exam) => (
                  <option key={exam._id} value={exam._id}>
                    {exam.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className={styles.filterActions}>
          <button
            className={styles.searchBtn}
            onClick={onSearchRegular}
            disabled={!filters.className || !filters.academicYear}
          >
            <FaSearch /> ফলাফল দেখুন
          </button>
          {["Play", "Nursery", "1", "2", "3", "4", "5"].includes(
            filters.className,
          ) && (
            <button
              className={styles.aggregateBtn}
              onClick={onShowAggregate}
              disabled={
                !filters.className ||
                !filters.academicYear ||
                isAggregateLoading
              }
            >
              <FaGraduationCap />{" "}
              {isAggregateLoading ? "লোড হচ্ছে..." : "চূড়ান্ত মূল্যায়ন"}
            </button>
          )}
          {hasData && (
            <button className={styles.exportBtn} onClick={onExportPDF}>
              <FaDownload /> PDF প্রিন্ট
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultFiltersSection;

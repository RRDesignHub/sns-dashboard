import React from "react";
import {
  FaSearch,
  FaUser,
  FaFilter,
  FaRedo,
  FaInfoCircle,
  FaCalendarAlt,
} from "react-icons/fa";
import { MdClass } from "react-icons/md";

import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import type {
  StudentFilters as Filters,
  ClassOption,
} from "../../../types/StudentDataTypes";

interface StudentFiltersProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  classes: ClassOption[];
  academicYears: string[];
  groups: { id: string; name: string }[];
  onSearch: () => void;
  onReset: () => void;
}

const StudentFilters: React.FC<StudentFiltersProps> = ({
  filters,
  setFilters,
  classes,
  academicYears,
  groups,
  onSearch,
  onReset,
}) => {
  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  return (
    <section className={styles.filterSection}>
      <div className={styles.filterCard}>
        <h3 className={styles.filterTitle}>
          <FaFilter /> ফিল্টার ও সার্চ
        </h3>

        <div className={styles.filterGrid}>
          <div className={styles.filterGroup}>
            <label>
              <MdClass /> শ্রেণি <span className={styles.required}>*</span>
            </label>

            <select
              value={filters.className}
              onChange={(e) => updateFilter("className", e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">-- শ্রেণি নির্বাচন করুন --</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {/* group name filter for class 9-10 */}
          {(filters.className === "9" || filters.className === "10") && (
            <div className={styles.filterGroup}>
              <label>
                <FaUser /> বিভাগ (গ্রুপ)
              </label>
              <select
                value={filters.groupName}
                onChange={(e) => updateFilter("groupName", e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">-- সব বিভাগ --</option>
                {groups.map((grp) => (
                  <option key={grp.id} value={grp.id}>
                    {grp.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={styles.filterGroup}>
            <label>
              <FaCalendarAlt /> শিক্ষাবর্ষ{" "}
              <span className={styles.required}>*</span>
            </label>

            <select
              value={filters.session}
              onChange={(e) => updateFilter("session", e.target.value)}
              className={styles.filterSelect}
            >
              {academicYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>
              <FaUser /> লিঙ্গ
            </label>

            <select
              value={filters.gender}
              onChange={(e) => updateFilter("gender", e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">সবাই</option>
              <option value="Male">ছেলে</option>
              <option value="Female">মেয়ে</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>
              <FaInfoCircle /> ধর্ম
            </label>

            <select
              value={filters.religion}
              onChange={(e) => updateFilter("religion", e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">সবাই</option>
              <option value="Islam">ইসলাম</option>
              <option value="Hindu">হিন্দু</option>
              <option value="Christian">খ্রিস্টান</option>
              <option value="Buddhist">বৌদ্ধ</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>
              <FaSearch /> সার্চ (আইডি / রোল / নাম)
            </label>

            <input
              type="text"
              placeholder="যেমন: SN-2026-0001 বা Rahim"
              value={filters.searchQuery}
              onChange={(e) => updateFilter("searchQuery", e.target.value)}
              className={styles.filterInput}
            />
          </div>
        </div>

        <div className={styles.filterActions}>
          <button type="button" className={styles.searchBtn} onClick={onSearch}>
            <FaSearch /> খুঁজুন
          </button>

          <button type="button" className={styles.clearBtn} onClick={onReset}>
            <FaRedo /> ফিল্টার মুছুন
          </button>
        </div>
      </div>
    </section>
  );
};

export default StudentFilters;

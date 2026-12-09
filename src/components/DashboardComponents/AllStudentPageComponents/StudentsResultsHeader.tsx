import React from "react";
import { FaPrint, FaEye, FaEyeSlash, FaTable, FaList } from "react-icons/fa";

import styles from "../../../styles/DashboardPages/AllStudents.module.scss";

interface StudentsResultsHeaderProps {
  className: string;
  session: string;
  count: number;
  isStudentTableVisible: boolean;
  isDynamicTableVisible: boolean;
  onToggleStudentTable: () => void;
  onToggleDynamicTable: () => void;
  onPrintList: () => void;
}

const StudentsResultsHeader: React.FC<StudentsResultsHeaderProps> = ({
  className,
  session,
  count,
  isStudentTableVisible,
  isDynamicTableVisible,
  onToggleStudentTable,
  onToggleDynamicTable,
  onPrintList,
}) => {
  return (
    <div className={styles.resultsHeader}>
      <h3>
        শ্রেণি: {className} | শিক্ষাবর্ষ: {session}
        <span className={styles.resultCount}>{count} জন শিক্ষার্থী</span>
      </h3>

      <div className={styles.headerActionsGroup}>
        <button
          type="button"
          className={`${styles.toggleTableBtn} ${
            isStudentTableVisible ? styles.toggleActive : ""
          }`}
          onClick={onToggleStudentTable}
          title={
            isStudentTableVisible
              ? "শিক্ষার্থী তালিকা লুকান"
              : "শিক্ষার্থী তালিকা দেখান"
          }
        >
          {isStudentTableVisible ? <FaEyeSlash /> : <FaEye />}
          <FaList />
          <span>{isStudentTableVisible ? "তালিকা লুকান" : "তালিকা দেখান"}</span>
        </button>

        <button
          type="button"
          className={`${styles.toggleTableBtn} ${
            isDynamicTableVisible ? styles.toggleActive : ""
          }`}
          onClick={onToggleDynamicTable}
          title={
            isDynamicTableVisible ? "ডাইনামিক শিট লুকান" : "ডাইনামিক শিট দেখান"
          }
        >
          {isDynamicTableVisible ? <FaEyeSlash /> : <FaEye />}
          <FaTable />
          <span>
            {isDynamicTableVisible
              ? "ডাইনামিক শিট লুকান"
              : "ডাইনামিক শিট দেখান"}
          </span>
        </button>

        <button
          type="button"
          className={styles.printBtnTop}
          onClick={onPrintList}
        >
          <FaPrint /> তালিকা প্রিন্ট
        </button>
      </div>
    </div>
  );
};

export default StudentsResultsHeader;

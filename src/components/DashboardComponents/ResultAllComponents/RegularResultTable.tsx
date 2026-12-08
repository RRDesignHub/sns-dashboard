import React from "react";
import { FaPrint, FaTrash, FaGraduationCap } from "react-icons/fa";
import styles from "../../../styles/DashboardPages/CLassBasedResult.module.scss";
import type { ResultListItem } from "../../../types/ClassBasedResult";

interface Props {
  results: ResultListItem[];
  isLoading: boolean;
  onPrint: (result: ResultListItem) => void;
  onDelete: (result: ResultListItem) => void;
}

const RegularResultTable: React.FC<Props> = ({
  results,
  isLoading,
  onPrint,
  onDelete,
}) => {
  if (isLoading) return <div className={styles.loading}>লোড হচ্ছে...</div>;
  if (results.length === 0)
    return (
      <div className={styles.emptyState}>
        <FaGraduationCap />
        <p>কোন ফলাফল পাওয়া যায়নি</p>
      </div>
    );

  return (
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
            {results.map((result, idx) => {
              const positionDisplay =
                result.isFailed || result.grade === "F"
                  ? "ফেল"
                  : result.position === 1
                    ? "🥇 ১ম"
                    : result.position === 2
                      ? "🥈 ২য়"
                      : result.position === 3
                        ? "🥉 ৩য়"
                        : `${result.position} তম`;
              return (
                <tr key={result._id} className={styles.resultRow}>
                  <td className={styles.slNo}>{idx + 1}</td>
                  <td className={styles.studentName}>{result.studentName}</td>
                  <td className={styles.roll}>{result.studentRoll}</td>
                  <td className={styles.marks}>
                    {result.totalObtained}/{result.totalMax}
                  </td>
                  <td className={styles.percentage}>{result.percentage}%</td>
                  <td className={styles.grade}>
                    <span
                      className={`${styles.gradeBadge} ${result.grade === "F" ? styles.fail : styles.pass}`}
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
                      className={`${styles.statusBadge} ${result.status === "published" ? styles.published : styles.draft}`}
                    >
                      {result.status === "published" ? "প্রকাশিত" : "ড্রাফট"}
                    </span>
                  </td>
                  <td className={styles.actions}>
                    <div className={styles.actionButtons}>
                      <button
                        className={styles.printBtn}
                        onClick={() => onPrint(result)}
                      >
                        <FaPrint />
                      </button>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => onDelete(result)}
                      >
                        <FaTrash />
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
  );
};

export default RegularResultTable;

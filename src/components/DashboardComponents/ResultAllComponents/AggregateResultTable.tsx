import React from "react";
import { FaPrint, FaGraduationCap } from "react-icons/fa";
import styles from "../../../styles/DashboardPages/CLassBasedResult.module.scss";
import type { AggregateResult } from "../../../types/ClassBasedResult";

interface Props {
  aggregateResults: AggregateResult[];
  onPrint: (agg: AggregateResult) => void;
}

const AggregateResultTable: React.FC<Props> = ({
  aggregateResults,
  onPrint,
}) => {
  if (aggregateResults.length === 0)
    return (
      <div className={styles.emptyState}>
        <FaGraduationCap />
        <p>কোন সামগ্রিক ফলাফল পাওয়া যায়নি</p>
        <p className={styles.emptyHint}>
          কমপক্ষে ৪টি সেমিস্টার রেজাল্ট থাকতে হবে
        </p>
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
              const positionDisplay =
                agg.summary.finalGrade === "F"
                  ? "ফেল"
                  : agg.position === 1
                    ? "🥇 ১ম"
                    : agg.position === 2
                      ? "🥈 ২য়"
                      : agg.position === 3
                        ? "🥉 ৩য়"
                        : `${agg.position} তম`;
              return (
                <tr key={agg.studentId} className={styles.resultRow}>
                  <td className={styles.slNo}>{idx + 1}</td>
                  <td className={styles.studentName}>
                    {agg.studentSnapshot.studentName}
                  </td>
                  <td className={styles.roll}>
                    {agg.studentSnapshot.classRoll}
                  </td>
                  <td className={styles.marks}>
                    {agg.summary.totalObtained}/{agg.summary.totalMax}
                  </td>
                  <td className={styles.percentage}>
                    {agg.summary.overallPercentage}%
                  </td>
                  <td className={styles.grade}>
                    <span
                      className={`${styles.gradeBadge} ${agg.summary.finalGrade === "F" ? styles.fail : styles.pass}`}
                    >
                      {agg.summary.finalGrade}
                    </span>
                  </td>
                  <td className={styles.gpa}>{agg.summary.averageGPA}</td>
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
                        onClick={() => onPrint(agg)}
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
  );
};

export default AggregateResultTable;

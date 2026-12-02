// components/AssignedSubjects.tsx
import React from "react";
import styles from "../../styles/DashboardPages/AssignClassSub.module.scss";
import type { ClassConfig } from "../../types/subjectTypes";

interface AssignedSubjectsProps {
  selectedClass: string;
  selectedGroup: string; // ✅ নতুন যোগ করা হলো
  selectedYear: string; // ✅ নতুন যোগ করা হলো
  classConfigs: ClassConfig[];
}

const AssignedSubjects: React.FC<AssignedSubjectsProps> = ({
  selectedClass,
  selectedGroup,
  selectedYear,
  classConfigs,
}) => {
  if (!selectedClass) return null;

  // ✅ সঠিক কনফিগ খোঁজা (ক্লাস + গ্রুপ + বছর)
  const selectedConfig = classConfigs.find(
    (c) =>
      c.classId === selectedClass &&
      (c.group || "") === (selectedGroup || "") &&
      c.academicYear === selectedYear,
  );

  if (!selectedConfig) return null;

  // ✅ নতুন markDistribution স্ট্রাকচার অনুযায়ী মার্কস রিটার্ন
  const getEffectiveMarks = (assigned: any) => {
    const subject = assigned.subjectId;
    const dist = assigned.markDistribution || {
      written: 0,
      mcq: 0,
      practical: 0,
      behavioral: 0,
    };

    return {
      totalMarks: subject.totalMarks,
      written: dist.written,
      mcq: dist.mcq,
      practical: dist.practical,
      behavioral: dist.behavioral,
    };
  };

  return (
    <div className={styles.assignedSubjectsCard}>
      <h3 className={styles.formTitle}>
        {selectedConfig.className}{" "}
        {selectedConfig.group ? `(${selectedConfig.group})` : ""} - নির্ধারিত
        বিষয়সমূহ
      </h3>

      {selectedConfig.subjects.length === 0 ? (
        <div className={styles.emptyAssigned}>
          <p>এই ক্লাসের জন্য কোন বিষয় নির্ধারণ করা হয়নি</p>
        </div>
      ) : (
        <div className={styles.assignedList}>
          {selectedConfig.subjects.map((assigned, idx) => {
            const subject = assigned.subjectId as any;
            const effectiveMarks = getEffectiveMarks(assigned);

            return (
              <div key={idx} className={styles.assignedItem}>
                {/* Serial Number */}
                <div className={styles.assignedNumber}>{idx + 1}</div>

                {/* Subject Info */}
                <div className={styles.assignedInfo}>
                  <div className={styles.assignedName}>
                    <strong>{subject.nameBn || subject.name}</strong>
                    <span className={styles.assignedCode}>{subject.code}</span>
                  </div>

                  {/* Marks Display */}
                  <div className={styles.assignedMarks}>
                    <div className={styles.marksContainer}>
                      <span className={styles.marksCustom}>
                        {effectiveMarks.totalMarks}
                      </span>
                    </div>

                    {/* ✅ নতুন ব্রেকডাউন (W, M, P, B) */}
                    <div className={styles.marksBreakdown}>
                      <span className={styles.academicMarks}>
                        📝 W: {effectiveMarks.written}
                      </span>
                      {effectiveMarks.mcq > 0 && (
                        <span className={styles.academicMarks}>
                          🔘 M: {effectiveMarks.mcq}
                        </span>
                      )}
                      {effectiveMarks.practical > 0 && (
                        <span className={styles.academicMarks}>
                          🔬 P: {effectiveMarks.practical}
                        </span>
                      )}
                      {effectiveMarks.behavioral > 0 && (
                        <span className={styles.behavioralMarks}>
                          🎯 B: {effectiveMarks.behavioral}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AssignedSubjects;

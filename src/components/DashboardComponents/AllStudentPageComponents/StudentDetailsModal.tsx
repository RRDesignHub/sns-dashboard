import React from "react";
import { FaInfoCircle } from "react-icons/fa";
import { format } from "date-fns";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import type { Student } from "../../../types/StudentDataTypes";

interface StudentDetailsModalProps {
  student: Student | null;
  onClose: () => void;
}

const DEFAULT_AVATAR = "https://i.ibb.co.com/V0jk4tCT/images.png";

const StudentDetailsModal: React.FC<StudentDetailsModalProps> = ({
  student,
  onClose,
}) => {
  if (!student) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <FaInfoCircle /> শিক্ষার্থীর বিস্তারিত
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="বন্ধ করুন"
          >
            &times;
          </button>
        </div>

        <div className={styles.modalHero}>
          <div className={styles.imageFrame}>
            <img
              src={student.image || DEFAULT_AVATAR}
              alt={student.studentName}
            />
          </div>
          <div className={styles.heroInfo}>
            <h2>{student.studentName}</h2>
            <div className={styles.badgeRow}>
              <span className={styles.idBadge}>আইডি: {student.studentID}</span>
              <span className={styles.classBadge}>
                শ্রেণি: {student.className} | রোল: {student.classRoll}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.detailsGrid}>
            <div className={styles.detailCard}>
              <span className={styles.detailLabel}>পিতার নাম</span>
              <span className={styles.detailValue}>{student.fatherName}</span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.detailLabel}>মাতার নাম</span>
              <span className={styles.detailValue}>{student.motherName}</span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.detailLabel}>জন্ম তারিখ</span>
              <span className={styles.detailValue}>
                {student.dateOfBirth
                  ? format(new Date(student.dateOfBirth), "dd MMM yyyy")
                  : "প্রযোজ্য নয়"}
              </span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.detailLabel}>মোবাইল নম্বর</span>
              <span className={styles.detailValue}>+880{student.mobileNo}</span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.detailLabel}>জন্ম নিবন্ধন নং</span>
              <span className={styles.detailValue}>
                {student.birthRegNo || "প্রযোজ্য নয়"}
              </span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.detailLabel}>বিভাগ</span>
              <span className={styles.detailValue}>
                {student.groupName || "প্রযোজ্য নয়"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsModal;

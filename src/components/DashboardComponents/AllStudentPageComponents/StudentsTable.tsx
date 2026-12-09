import React from "react";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import type { Student } from "../../../types/StudentDataTypes";
import StudentTableRow from "./StudentTableRow";

interface StudentsTableProps {
  students: Student[];
  onViewDetails: (student: Student) => void;
  onEdit: (studentID: string) => void;
  onDelete: (student: Student) => void;
}

const StudentsTable: React.FC<StudentsTableProps> = ({
  students,
  onViewDetails,
  onEdit,
  onDelete,
}) => {
  return (
    <div className={styles.tableContainer}>
      <div className={styles.tableWrapper}>
        <table className={styles.studentTable}>
          <thead>
            <tr>
              <th>ছবি</th>
              <th>রোল</th>
              <th>নাম</th>
              <th>জন্ম তারিখ</th>
              <th>মোবাইল</th>
              <th>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <StudentTableRow
                key={student._id}
                student={student}
                onViewDetails={onViewDetails}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentsTable;

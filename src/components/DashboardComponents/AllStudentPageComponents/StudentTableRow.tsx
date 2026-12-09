import React from "react";
import { FaTrash, FaEdit, FaInfoCircle } from "react-icons/fa";
import { format } from "date-fns";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import type { Student } from "../../../types/StudentDataTypes";

interface StudentTableRowProps {
  student: Student;
  onViewDetails: (student: Student) => void;
  onEdit: (studentID: string) => void;
  onDelete: (student: Student) => void;
}

const DEFAULT_AVATAR = "https://i.ibb.co.com/V0jk4tCT/images.png";

const StudentTableRow: React.FC<StudentTableRowProps> = ({
  student,
  onViewDetails,
  onEdit,
  onDelete,
}) => {
  const formattedDate = student.dateOfBirth
    ? format(new Date(student.dateOfBirth), "dd MMM yyyy")
    : "N/A";

  return (
    <tr>
      <td className={styles.imgCell}>
        <img
          src={student.image || DEFAULT_AVATAR}
          alt={student.studentName}
          className={styles.studentImg}
        />
      </td>
      <td className={styles.rollCell}>{student.classRoll}</td>
      <td className={styles.nameCell}>
        {student.studentName} <br />
        <small>{student.studentID}</small>
      </td>
      <td>{formattedDate}</td>
      <td>0{student.mobileNo}</td>
      <td>
        <div className={styles.actionButtons}>
          <button
            type="button"
            className={styles.detailsBtn}
            title="বিস্তারিত দেখুন"
            onClick={() => onViewDetails(student)}
          >
            <FaInfoCircle />
          </button>
          <button
            type="button"
            className={styles.editBtn}
            title="তথ্য আপডেট করুন"
            onClick={() => onEdit(student.studentID)}
          >
            <FaEdit />
          </button>
          <button
            type="button"
            className={styles.deleteBtn}
            title="মুছে ফেলুন"
            onClick={() => onDelete(student)}
          >
            <FaTrash />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default StudentTableRow;

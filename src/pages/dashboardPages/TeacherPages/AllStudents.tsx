import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FaInfoCircle } from "react-icons/fa";
import Swal from "sweetalert2";

import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";

import type {
  ClassOption,
  Student,
  StudentFilters as Filters,
} from "../../../types/StudentDataTypes";
import StudentsPageHeader from "../../../components/DashboardComponents/AllStudentPageComponents/PageHeader";
import StudentFilters from "../../../components/DashboardComponents/AllStudentPageComponents/StudentFilters";
import StudentsResultsHeader from "../../../components/DashboardComponents/AllStudentPageComponents/StudentsResultsHeader";
import StudentsTable from "../../../components/DashboardComponents/AllStudentPageComponents/StudentsTable";
import StudentDetailsModal from "../../../components/DashboardComponents/AllStudentPageComponents/StudentDetailsModal";
import { printStudentList } from "../../../components/DashboardComponents/AllStudentPageComponents/printStudentList";
import { sortStudentsByRoll } from "../../../components/DashboardComponents/AllStudentPageComponents/studentPrint.utils";
import DynamicColumnTable from "../../../components/DashboardComponents/AllStudentPageComponents/DynamicColumnTable";
import StudentUpdateModal from "../../../components/DashboardComponents/AllStudentPageComponents/StudentUpdateModal";

const CLASSES: ClassOption[] = [
  { id: "Play", name: "Play" },
  { id: "Nursery", name: "Nursery" },
  { id: "1", name: "Class 1" },
  { id: "2", name: "Class 2" },
  { id: "3", name: "Class 3" },
  { id: "4", name: "Class 4" },
  { id: "5", name: "Class 5" },
  { id: "6", name: "Class 6" },
  { id: "7", name: "Class 7" },
  { id: "8", name: "Class 8" },
  { id: "9", name: "Class 9" },
  { id: "10", name: "Class 10" },
];
const GROUPS = [
  { id: "Science", name: "বিজ্ঞান" },
  { id: "Commerce", name: "ব্যবসায় শিক্ষা" },
  { id: "Humanities", name: "মানবিক" },
];
const AllStudents: React.FC = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const currentYear = new Date().getFullYear();
  const academicYears = useMemo(
    () => Array.from({ length: 6 }, (_, i) => (currentYear + 1 - i).toString()),
    [currentYear],
  );

  const [filters, setFilters] = useState<Filters>({
    className: "",
    session: currentYear.toString(),
    groupName: "all",
    gender: "all",
    religion: "all",
    searchQuery: "",
  });

  // ✅ কোন স্টুডেন্টকে এডিট করা হচ্ছে তা ধরে রাখার জন্য
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [searchParams, setSearchParams] = useState<Filters | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // toggle between the student normal and dynamic table state:
  const [showStudentTable, setShowStudentTable] = useState<boolean>(true);
  const [showDynamicTable, setShowDynamicTable] = useState<boolean>(true);

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["students", searchParams],
    queryFn: async () => {
      if (!searchParams) return [];
      const { data } = await axiosSecure.get("/api/students", {
        params: searchParams,
      });
      return data.data || [];
    },
    enabled: !!searchParams,
  });

  const sortedStudents = useMemo(
    () => sortStudentsByRoll(students),
    [students],
  );

  const handleSearch = () => {
    if (!filters.className) {
      Swal.fire(
        "সতর্কতা!",
        "অনুগ্রহ করে অন্তত একটি শ্রেণি নির্বাচন করুন।",
        "warning",
      );
      return;
    }
    setSearchParams(filters);
  };

  const handleRemoveFilters = () => {
    setFilters({
      className: "",
      session: currentYear.toString(),
      groupName: "",
      gender: "all",
      religion: "all",
      searchQuery: "",
    });
    setSearchParams(null);
  };

  const deleteMutation = useMutation({
    mutationFn: async (studentID: string) => {
      const { data } = await axiosSecure.delete(`/api/students/${studentID}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      Swal.fire("সফল!", "শিক্ষার্থীর তথ্য মুছে ফেলা হয়েছে।", "success");
    },
    onError: (error: any) => {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "মুছতে ব্যর্থ হয়েছে।",
        "error",
      );
    },
  });

  const handleDelete = (student: Student) => {
    Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: `${student.studentName} এর তথ্য স্থায়ীভাবে মুছে যাবে!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#16a34a",
      confirmButtonText: "হ্যাঁ, মুছুন",
      cancelButtonText: "বাতিল করুন",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(student.studentID);
      }
    });
  };

  // ✅ handleEdit আপডেট students data
  const handleEdit = (student: Student) => {
    setEditingStudent(student);
  };

  const handlePrint = () => {
    printStudentList({
      students,
      className: filters.className,
      session: filters.session,
    });
  };

  return (
    <div className={styles.studentListPage}>
      <StudentsPageHeader />
      <StudentFilters
        filters={filters}
        setFilters={setFilters}
        classes={CLASSES}
        academicYears={academicYears}
        groups={GROUPS}
        onSearch={handleSearch}
        onReset={handleRemoveFilters}
      />
      {searchParams && (
        <section className={styles.resultsSection}>
          <StudentsResultsHeader
            className={filters.className}
            session={filters.session}
            count={students.length}
            isStudentTableVisible={showStudentTable}
            isDynamicTableVisible={showDynamicTable}
            onToggleStudentTable={() => setShowStudentTable((prev) => !prev)}
            onToggleDynamicTable={() => setShowDynamicTable((prev) => !prev)}
            onPrintList={handlePrint}
          />

          {isLoading ? (
            <div className={styles.loading}>লোড হচ্ছে...</div>
          ) : students.length === 0 ? (
            <div className={styles.emptyState}>
              <FaInfoCircle />
              <p>কোন শিক্ষার্থী পাওয়া যায়নি</p>
              <p className={styles.emptyHint}>
                ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন
              </p>
            </div>
          ) : (
            <>
              <div className={styles.tablesStack}>
                {showStudentTable && (
                  <StudentsTable
                    students={sortedStudents}
                    onViewDetails={setSelectedStudent}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                )}

                {!showStudentTable && !showDynamicTable && (
                  <div className={styles.emptyState}>
                    <FaInfoCircle />
                    <p>উভয় টেবিল বর্তমানে লুকানো আছে</p>
                    <p className={styles.emptyHint}>
                      উপরের শো/হাইড বাটনে ক্লিক করে যেকোনো টেবিল আবার দেখুন
                    </p>
                  </div>
                )}
              </div>
              {showDynamicTable && (
                <DynamicColumnTable
                  className={filters.className}
                  session={filters.session}
                  students={sortedStudents}
                  onHideTable={() => setShowDynamicTable(false)}
                />
              )}
            </>
          )}
        </section>
      )}
      <StudentDetailsModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
      {/* // ৪. update student মডাল রেন্ডার */}
      {editingStudent && (
        <StudentUpdateModal
          student={editingStudent}
          onClose={() => setEditingStudent(null)}
        />
      )}
    </div>
  );
};

export default AllStudents;

import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FaSearch,
  FaPrint,
  FaFilter,
  FaRedo,
  FaCalendarAlt,
  FaIdCard,
  FaInfoCircle,
} from "react-icons/fa";
import { MdClass } from "react-icons/md";
import Swal from "sweetalert2";

import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import styles from "../../../styles/DashboardPages/TeachersPagesStyle/AdmitCard.module.scss";

interface Student {
  _id: string;
  studentID: string;
  studentName: string;
  className: string;
  classRoll: string | number;
  fatherName?: string;
  motherName?: string;
  image?: string;
  session: string;
  groupName?: string;
}

interface Filters {
  className: string;
  session: string;
  examName: string;
}

type PrintMode = "all" | "single" | null;

const DEFAULT_IMAGE = "https://i.ibb.co.com/V0jk4tCT/images.png";

const classes = [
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

const AdmitCards: React.FC = () => {
  const axiosSecure = useAxiosSecure();

  const currentYear = new Date().getFullYear().toString();

  // Filter states
  const [filters, setFilters] = useState<Filters>({
    className: "",
    session: currentYear,
    examName: "",
  });

  // Search trigger
  const [searchParams, setSearchParams] = useState<Filters | null>(null);

  // Printing states
  const [printMode, setPrintMode] = useState<PrintMode>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  );

  // Academic years
  const academicYears = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) =>
        (new Date().getFullYear() + 1 - i).toString(),
      ),
    [],
  );

  // ✅ ডাটাবেস থেকে এক্সাম লোড করুন
  const { data: availableExams = [], isLoading: isExamsLoading } = useQuery({
    queryKey: ["exams-for-admit", filters.session, filters.className],
    queryFn: async () => {
      if (!filters.session || !filters.className) return [];

      const { data } = await axiosSecure.get("/api/exams/class", {
        params: {
          academicYear: filters.session,
          className: filters.className,
        },
      });
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!filters.session && !!filters.className,
  });

  // ✅ Fetch students after clicking search
  const {
    data: students = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useQuery<Student[]>({
    queryKey: ["admit-card-students", searchParams],
    queryFn: async () => {
      if (!searchParams) return [];

      const { data } = await axiosSecure.get("/api/students/class/admit-card", {
        params: {
          className: searchParams.className,
          session: searchParams.session,
          examName: searchParams.examName,
        },
      });

      return Array.isArray(data.data) ? data.data : [];
    },
    enabled: !!searchParams,
  });

  // ✅ Sort by class roll
  const sortedStudents = useMemo(() => {
    return [...students].sort(
      (a, b) => Number(a.classRoll) - Number(b.classRoll),
    );
  }, [students]);

  // ✅ Search handler
  const handleSearch = () => {
    console.log("Current Filters:", filters);
    if (!filters.className || !filters.session || !filters.examName) {
      Swal.fire({
        title: "অসম্পূর্ণ তথ্য!",
        text: "অনুগ্রহ করে শ্রেণি, শিক্ষাবর্ষ ও পরীক্ষার নাম নির্বাচন করুন।",
        icon: "warning",
        confirmButtonText: "ঠিক আছে",
        confirmButtonColor: "#15803d",
      });
      return;
    }

    // Prevent printing an old result while fetching new data
    setPrintMode(null);
    setSelectedStudentId(null);
    setSearchParams({ ...filters });
  };

  // Reset filters
  const handleReset = () => {
    setFilters({
      className: "",
      session: currentYear,
      examName: "",
    });

    setSearchParams(null);
    setPrintMode(null);
    setSelectedStudentId(null);
  };

  // Print after the print layout has rendered
  useEffect(() => {
    if (!printMode) return;

    const handleAfterPrint = () => {
      setPrintMode(null);
      setSelectedStudentId(null);
    };

    window.addEventListener("afterprint", handleAfterPrint);

    const timer = window.setTimeout(() => {
      window.print();
    }, 300);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printMode, selectedStudentId]);

  // Print entire class
  const handlePrintAll = () => {
    if (!sortedStudents.length || isFetching) {
      Swal.fire(
        "সতর্কতা!",
        "প্রিন্ট করার জন্য কোনো শিক্ষার্থী পাওয়া যায়নি।",
        "warning",
      );
      return;
    }

    setSelectedStudentId(null);
    setPrintMode("all");
  };

  // Print individual student
  const handlePrintSingle = (student: Student) => {
    setSelectedStudentId(student._id);
    setPrintMode("single");
  };

  const selectedExamLabel = filters.examName || "";
  const loading = isLoading || isFetching;

  return (
    <div className={styles.admitPage}>
      {/* ================= HERO ================= */}
      <section className={styles.hero}>
        <div className={styles.heroIcon}>
          <FaIdCard />
        </div>

        <h1 className={styles.heroTitle}>শিক্ষার্থীদের এডমিট কার্ড</h1>

        <p className={styles.heroSubtitle}>
          শ্রেণি, শিক্ষাবর্ষ ও পরীক্ষার তথ্য নির্বাচন করে শিক্ষার্থীদের এডমিট
          কার্ড তৈরি ও প্রিন্ট করুন।
        </p>

        <div className={styles.heroDecor} />
      </section>

      {/* ================= FILTER SECTION ================= */}
      <section className={styles.filterSection}>
        <div className={styles.filterCard}>
          <h3 className={styles.filterTitle}>
            <FaFilter />
            অনুসন্ধান ও ফিল্টার
          </h3>

          <div className={styles.filterGrid}>
            {/* Class */}
            <div className={styles.filterGroup}>
              <label>
                <MdClass />
                শ্রেণি
                <span className={styles.required}>*</span>
              </label>

              <select
                value={filters.className}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    className: e.target.value, // 👈 এখানে e.target.value হলো cls.id
                    examName: "", // ✅ ক্লাস চেঞ্জ হলে এক্সাম রিসেট হবে
                  })
                }
                className={styles.filterSelect}
              >
                <option value="">শ্রেণি নির্বাচন করুন</option>
                {classes.map((cls) => (
                  // 👈 value={cls} নয়, value={cls.id} হবে
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Academic Year */}
            <div className={styles.filterGroup}>
              <label>
                <FaCalendarAlt />
                শিক্ষাবর্ষ
                <span className={styles.required}>*</span>
              </label>

              <select
                value={filters.session}
                onChange={(e) => {
                  setFilters({
                    ...filters,
                    session: e.target.value,
                    examName: "", // ✅ বছর বদলালে এক্সাম রিসেট হবে
                  });
                }}
                className={styles.filterSelect}
              >
                <option value="">শিক্ষাবর্ষ নির্বাচন করুন</option>

                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            {/* Exam */}
            <div className={styles.filterGroup}>
              <label>
                <FaIdCard />
                পরীক্ষার নাম
                <span className={styles.required}>*</span>
              </label>

              <select
                value={filters.examName}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    examName: e.target.value,
                  })
                }
                className={styles.filterSelect}
                // 👈 ক্লাস বা সেশন সিলেক্ট না করলে ডিজেবল থাকবে
                disabled={
                  !filters.session || !filters.className || isExamsLoading
                }
              >
                <option value="">
                  {isExamsLoading
                    ? "এক্সাম লোড হচ্ছে..."
                    : !filters.session || !filters.className
                      ? "আগে শ্রেণি ও শিক্ষাবর্ষ নির্বাচন করুন"
                      : "পরীক্ষা নির্বাচন করুন"}
                </option>
                {availableExams.map((exam: any) => (
                  <option key={exam._id} value={exam.name}>
                    {exam.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filter Buttons */}
          <div className={styles.filterActions}>
            <button
              type="button"
              className={styles.searchBtn}
              onClick={handleSearch}
              disabled={loading}
            >
              <FaSearch />
              {loading ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
            </button>

            <button
              type="button"
              className={styles.clearBtn}
              onClick={handleReset}
            >
              <FaRedo />
              রিসেট
            </button>
          </div>

          <p className={styles.filterNote}>
            <FaInfoCircle />
            সঠিক এডমিট কার্ড তৈরি করতে অবশ্যই তিনটি তথ্য নির্বাচন করুন।
          </p>
        </div>
      </section>

      {/* ================= RESULTS ================= */}
      {searchParams && (
        <section className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <div>
              <h3>শিক্ষার্থী তালিকা</h3>

              <p>
                শ্রেণি: {searchParams.className}
                <span>|</span>
                শিক্ষাবর্ষ: {searchParams.session}
                <span>|</span>
                {selectedExamLabel}
              </p>
            </div>

            <div className={styles.resultActions}>
              <span className={styles.resultCount}>
                মোট {students.length} জন
              </span>

              <button
                type="button"
                className={styles.printAllBtn}
                onClick={handlePrintAll}
                disabled={!students.length || loading}
              >
                <FaPrint />
                সম্পূর্ণ ক্লাস প্রিন্ট
              </button>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className={styles.loading}>
              শিক্ষার্থীদের তথ্য লোড হচ্ছে...
            </div>
          )}

          {/* API Error */}
          {isError && (
            <div className={styles.emptyState}>
              <FaInfoCircle />
              <p>
                {(error as any)?.response?.data?.message ||
                  "তথ্য সংগ্রহ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"}
              </p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !isError && students.length === 0 && (
            <div className={styles.emptyState}>
              <FaInfoCircle />
              <p>কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
              <span>নির্বাচিত শ্রেণি ও শিক্ষাবর্ষের তথ্য যাচাই করুন।</span>
            </div>
          )}

          {/* Student Table */}
          {!loading && !isError && students.length > 0 && (
            <div className={styles.tableContainer}>
              <table className={styles.studentTable}>
                <thead>
                  <tr>
                    <th>ছবি</th>
                    <th>রোল</th>
                    <th>শিক্ষার্থীর নাম</th>
                    <th>শিক্ষার্থী আইডি</th>
                    <th>অ্যাকশন</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <img
                          src={student.image || DEFAULT_IMAGE}
                          alt={student.studentName}
                          className={styles.studentImg}
                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_IMAGE;
                          }}
                        />
                      </td>

                      <td className={styles.rollCell}>{student.classRoll}</td>

                      <td className={styles.nameCell}>{student.studentName}</td>

                      <td>{student.studentID}</td>

                      <td>
                        <button
                          type="button"
                          className={styles.printBtn}
                          onClick={() => handlePrintSingle(student)}
                          title="এডমিট কার্ড প্রিন্ট করুন"
                        >
                          <FaPrint />
                          প্রিন্ট
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ================= PRINT LAYOUT ================= */}
      <div
        className={`${styles.printArea} ${
          printMode === "all"
            ? styles.printAll
            : printMode === "single"
              ? styles.printSingle
              : ""
        }`}
      >
        {sortedStudents.map((student) => (
          <article
            key={student._id}
            className={`${styles.admitCard} ${
              printMode === "single" && selectedStudentId === student._id
                ? styles.isPrintTarget
                : ""
            }`}
          >
            {/* School Header */}
            <header className={styles.cardHeader}>
              <div className={styles.headerTop}>
                <img
                  src="/logob.png"
                  alt="School Logo"
                  className={styles.schoolLogo}
                />
                <div className={styles.schoolInfo}>
                  <h1>শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</h1>
                  <p>
                    ১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম || স্থাপিত:
                    ২০০৪
                  </p>
                </div>
              </div>

              {/* ✅ নতুন এক্সাম ও প্রবেশপত্র টেক্সট */}
              <div className={styles.headerExam}>
                <p>
                  {selectedExamLabel} পরীক্ষা - {searchParams?.session}
                </p>
                <h2>প্রবেশপত্র</h2>
              </div>
            </header>

            {/* Card Body (2-Column Grid) */}
            <div className={styles.cardBody}>
              <div className={styles.studentDetails}>
                <div className={styles.detailRow}>
                  <span>শিক্ষার্থীর নাম</span>
                  <strong>{student.studentName}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>শিক্ষার্থী আইডি</span>
                  <strong>{student.studentID}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>পিতার নাম</span>
                  <strong>{student.fatherName || "—"}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>মাতার নাম</span>
                  <strong>{student.motherName || "—"}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>শ্রেণি</span>
                  <strong>{student.className}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>রোল নম্বর</span>
                  <strong>{student.classRoll}</strong>
                </div>

                {student.groupName && (
                  <div className={styles.detailRow}>
                    <span>বিভাগ</span>
                    <strong>{student.groupName}</strong>
                  </div>
                )}
                <div className={styles.detailRow}>
                  <span>শিক্ষাবর্ষ</span>
                  <strong>{searchParams?.session}</strong>
                </div>
              </div>

              {/* Student Photo */}
              <div className={styles.photoSection}>
                <img
                  src={student.image || DEFAULT_IMAGE}
                  alt={student.studentName}
                  className={styles.studentPhoto}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_IMAGE;
                  }}
                />
                <p>শিক্ষার্থীর ছবি</p>
              </div>
            </div>

            {/* Instructions */}
            <div className={styles.instructions}>
              <h4>নির্দেশনাবলি:</h4>
              <ul>
                <li>পরীক্ষার হলে প্রবেশপত্র সঙ্গে আনতে হবে।</li>
                <li>পরীক্ষা শুরুর নির্ধারিত সময়ের পূর্বে উপস্থিত হতে হবে।</li>
                <li>পরীক্ষার হলে শৃঙ্খলা ও নিয়মকানুন মেনে চলতে হবে।</li>
                <li>প্রবেশপত্র ছাড়া পরীক্ষায় অংশগ্রহণ করা যাবে না।</li>
              </ul>
            </div>

            {/* Signatures */}
            <footer className={styles.cardFooter}>
              <div className={styles.signature}>
                <span />
                <p>শ্রেণি শিক্ষকের স্বাক্ষর</p>
              </div>

              <div className={styles.signature}>
                <span />
                <p>পরীক্ষা নিয়ন্ত্রকের স্বাক্ষর</p>
              </div>

              <div className={styles.signature}>
                <span />
                <p>প্রধান শিক্ষকের স্বাক্ষর</p>
              </div>
            </footer>

            <div className={styles.cardWatermark}>
              <img src="/logob.svg" alt="" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default AdmitCards;

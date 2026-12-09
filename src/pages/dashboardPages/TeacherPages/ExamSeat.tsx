import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FaSearch,
  FaPrint,
  FaFilter,
  FaRedo,
  FaCalendarAlt,
  FaSchool,
  FaLayerGroup,
  FaIdCard,
  FaInfoCircle,
} from "react-icons/fa";
import Swal from "sweetalert2";

import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import styles from "../../../styles/DashboardPages/TeachersPagesStyle/ExamSeat.module.scss";

interface Student {
  _id: string;
  studentID: string;
  studentName: string;
  className: string;
  classRoll: string | number;
  image?: string;
  session?: string;
}

interface ClassGroup {
  className: string;
  totalStudents: number;
  students: Student[];
}

interface Filters {
  section: string;
  session: string;
  examName: string;
}

interface PrintData {
  className: string;
  students: Student[];
}

const DEFAULT_IMAGE = "https://i.ibb.co.com/V0jk4tCT/images.png";

const ITEMS_PER_PAGE = 9;

const ExamSeatCards: React.FC = () => {
  const axiosSecure = useAxiosSecure();

  const currentYear = new Date().getFullYear().toString();

  const [filters, setFilters] = useState<Filters>({
    section: "",
    session: currentYear,
    examName: "",
  });

  const [searchParams, setSearchParams] = useState<Filters | null>(null);
  const [printData, setPrintData] = useState<PrintData | null>(null);

  // ================= EXAM LIST =================

  const { data: availableExams = [], isLoading: isExamsLoading } = useQuery({
    queryKey: ["exams-for-seat", filters.section, filters.session],
    queryFn: async () => {
      if (!filters.section || !filters.session) return [];

      const { data } = await axiosSecure.get("/api/exams/class", {
        params: {
          section: filters.section,
          academicYear: filters.session,
        },
      });

      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!filters.section && !!filters.session,
  });

  // ================= CLASS-WISE STUDENTS =================

  const {
    data: classGroups = [],
    isLoading: isStudentsLoading,
    isFetching: isStudentsFetching,
    isError,
    error,
  } = useQuery<ClassGroup[]>({
    queryKey: ["seat-card-data", searchParams],
    queryFn: async () => {
      if (!searchParams) return [];

      const { data } = await axiosSecure.get(
        "/api/students/section/exam-seat-card",
        {
          params: {
            section: searchParams.section,
            session: searchParams.session,
          },
        },
      );

      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!searchParams,
  });

  const loading = isStudentsLoading || isStudentsFetching;

  // ================= HELPERS =================

  const formatClassName = (className: string) => {
    if (className === "Play" || className === "Nursery") {
      return className;
    }

    return `Class ${className}`;
  };

  const sortedGroups = useMemo(() => {
    return [...classGroups].map((group) => ({
      ...group,
      students: [...(group.students || [])].sort(
        (a, b) => Number(a.classRoll) - Number(b.classRoll),
      ),
    }));
  }, [classGroups]);

  // Divide students into groups of 12 for A4 printing.
  const printPages = useMemo(() => {
    if (!printData) return [];

    const pages: Student[][] = [];

    for (let i = 0; i < printData.students.length; i += ITEMS_PER_PAGE) {
      pages.push(printData.students.slice(i, i + ITEMS_PER_PAGE));
    }

    return pages;
  }, [printData]);

  // ================= SEARCH =================

  const handleSearch = () => {
    if (!filters.section || !filters.session || !filters.examName) {
      Swal.fire({
        title: "অসম্পূর্ণ তথ্য!",
        text: "অনুগ্রহ করে সেকশন, শিক্ষাবর্ষ ও পরীক্ষার নাম নির্বাচন করুন।",
        icon: "warning",
        confirmButtonText: "ঠিক আছে",
        confirmButtonColor: "#15803d",
      });
      return;
    }

    setPrintData(null);
    setSearchParams({ ...filters });
  };

  // ================= RESET =================

  const handleReset = () => {
    setFilters({
      section: "",
      session: currentYear,
      examName: "",
    });

    setSearchParams(null);
    setPrintData(null);
  };

  // ================= PRINT =================

  const handlePrintClass = (group: ClassGroup) => {
    const students = [...(group.students || [])].sort(
      (a, b) => Number(a.classRoll) - Number(b.classRoll),
    );

    if (!students.length) {
      Swal.fire({
        title: "সতর্কতা!",
        text: "এই শ্রেণিতে কোনো শিক্ষার্থী পাওয়া যায়নি।",
        icon: "warning",
        confirmButtonColor: "#15803d",
      });
      return;
    }

    setPrintData({
      className: group.className,
      students,
    });
  };

  // Wait for print layout and images to render before opening print dialog.
  useEffect(() => {
    if (!printData) return;

    let cancelled = false;

    const handleAfterPrint = () => {
      setPrintData(null);
    };

    window.addEventListener("afterprint", handleAfterPrint);

    const preparePrint = async () => {
      const images = Array.from(
        document.querySelectorAll<HTMLImageElement>(`.${styles.printArea} img`),
      );

      await Promise.all(
        images.map((img) => {
          if (img.complete) return Promise.resolve();

          return new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
        }),
      );

      if (cancelled) return;

      // Allow the browser to finish painting the print layout.
      window.setTimeout(() => {
        if (!cancelled) window.print();
      }, 300);
    };

    preparePrint();

    return () => {
      cancelled = true;
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printData]);

  // ================= RENDER =================

  return (
    <div className={styles.seatCardPage}>
      {/* ================= HERO ================= */}

      <section className={styles.hero}>
        <div className={styles.heroIcon}>
          <FaIdCard />
        </div>

        <h1 className={styles.heroTitle}>পরীক্ষার সিট কার্ড</h1>

        <p className={styles.heroSubtitle}>
          সেকশন, শিক্ষাবর্ষ ও পরীক্ষার তথ্য নির্বাচন করে শ্রেণিভিত্তিক
          শিক্ষার্থীদের সিট কার্ড তৈরি ও প্রিন্ট করুন।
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
            {/* Section */}

            <div className={styles.formGroup}>
              <label>
                <FaLayerGroup />
                সেকশন
                <span className={styles.required}>*</span>
              </label>

              <select
                value={filters.section}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    section: e.target.value,
                    examName: "",
                  })
                }
                className={styles.filterSelect}
              >
                <option value="">সেকশন নির্বাচন করুন</option>
                <option value="primary">প্রাথমিক (Play - ৫ম)</option>
                <option value="higher">উচ্চ (৬ষ্ঠ - ১০ম)</option>
              </select>
            </div>

            {/* Academic Year */}

            <div className={styles.formGroup}>
              <label>
                <FaCalendarAlt />
                শিক্ষাবর্ষ
                <span className={styles.required}>*</span>
              </label>

              <select
                value={filters.session}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    session: e.target.value,
                    examName: "",
                  })
                }
                className={styles.filterSelect}
              >
                <option value="">শিক্ষাবর্ষ নির্বাচন করুন</option>

                {Array.from({ length: 10 }, (_, i) =>
                  (new Date().getFullYear() + 1 - i).toString(),
                ).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            {/* Exam */}

            <div className={styles.formGroup}>
              <label>
                <FaSchool />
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
                disabled={!filters.section || isExamsLoading}
              >
                <option value="">
                  {isExamsLoading
                    ? "পরীক্ষার তথ্য লোড হচ্ছে..."
                    : !filters.section
                      ? "আগে সেকশন নির্বাচন করুন"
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

          {/* Actions */}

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
            প্রতিটি A4 পৃষ্ঠায় ১২টি সিট কার্ড প্রিন্ট হবে।
          </p>
        </div>
      </section>

      {/* ================= RESULTS ================= */}

      {searchParams && (
        <section className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <div>
              <h3>শ্রেণিভিত্তিক শিক্ষার্থী তালিকা</h3>

              <p>
                সেকশন:{" "}
                {searchParams.section === "primary" ? "প্রাথমিক" : "উচ্চ"}
                <span>|</span>
                শিক্ষাবর্ষ: {searchParams.session}
                <span>|</span>
                {searchParams.examName}
              </p>
            </div>

            <div className={styles.resultCount}>
              মোট শ্রেণি: {classGroups.length}
            </div>
          </div>

          {/* Loading */}

          {loading && (
            <div className={styles.loading}>
              শ্রেণিভিত্তিক শিক্ষার্থীদের তথ্য লোড হচ্ছে...
            </div>
          )}

          {/* Error */}

          {isError && (
            <div className={styles.emptyState}>
              <FaInfoCircle />
              <p>
                {(error as any)?.response?.data?.message ||
                  "তথ্য সংগ্রহ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"}
              </p>
            </div>
          )}

          {/* Empty */}

          {!loading && !isError && classGroups.length === 0 && (
            <div className={styles.emptyState}>
              <FaInfoCircle />
              <p>কোনো শ্রেণির তথ্য পাওয়া যায়নি।</p>
              <span>নির্বাচিত সেকশন ও শিক্ষাবর্ষ যাচাই করুন।</span>
            </div>
          )}

          {/* Class Table */}

          {!loading && !isError && classGroups.length > 0 && (
            <div className={styles.tableContainer}>
              <table className={styles.classTable}>
                <thead>
                  <tr>
                    <th>ক্রমিক</th>
                    <th>শ্রেণি</th>
                    <th>মোট শিক্ষার্থী</th>
                    <th>প্রতি পৃষ্ঠায় কার্ড</th>
                    <th>মোট পৃষ্ঠা</th>
                    <th>অ্যাকশন</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedGroups.map((group, index) => {
                    const totalStudents = group.students.length;
                    const totalPages = Math.ceil(
                      totalStudents / ITEMS_PER_PAGE,
                    );

                    return (
                      <tr key={group.className}>
                        <td>{index + 1}</td>

                        <td className={styles.classNameCell}>
                          {formatClassName(group.className)}
                        </td>

                        <td>{totalStudents} জন</td>

                        <td>
                          <span className={styles.cardLimit}>৯টি</span>
                        </td>

                        <td>{totalPages} পৃষ্ঠা</td>

                        <td>
                          <button
                            type="button"
                            onClick={() => handlePrintClass(group)}
                            disabled={!totalStudents || !!printData}
                            className={styles.printBtn}
                          >
                            <FaPrint />
                            সিট কার্ড প্রিন্ট
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ================= PRINT AREA ================= */}

      {/* ================= PRINT AREA ================= */}
      <div className={styles.printArea}>
        {printData &&
          printPages.map((pageStudents, pageIndex) => (
            <section
              className={styles.printSheet}
              key={`${printData.className}-${pageIndex}`}
            >
              {pageStudents.map((student) => (
                <article className={styles.seatCard} key={student._id}>
                  {/* School Header */}
                  <header className={styles.cardHeader}>
                    <img
                      src="/logob.png"
                      alt="School Logo"
                      className={styles.schoolLogo}
                    />
                    <div className={styles.schoolInfo}>
                      <h2>শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</h2>
                      <p>১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম</p>
                    </div>
                  </header>

                  {/* Exam Name */}
                  <div className={styles.examHeading}>
                    <span>
                      {searchParams?.examName} - {searchParams?.session}
                    </span>
                  </div>

                  {/* Student Details */}
                  <div className={styles.cardBody}>
                    <div className={styles.photoSection}>
                      <img
                        src={student.image || DEFAULT_IMAGE}
                        alt={student.studentName}
                        className={styles.studentPhoto}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_IMAGE;
                        }}
                      />
                    </div>
                    <div className={styles.studentDetails}>
                      <h3 className={styles.studentName}>
                        {student.studentName}
                      </h3>

                      <div className={styles.infoGrid}>
                        <div className={styles.infoItem}>
                          <span>শ্রেণি</span>
                          <strong>{student.className}</strong>
                        </div>
                        <div className={styles.infoItem}>
                          <span>রোল নম্বর</span>
                          <strong>{student.classRoll}</strong>
                        </div>
                        {/* যদি গ্রুপ থাকে */}
                        {(student as any).groupName && (
                          <div className={styles.infoItem}>
                            <span>বিভাগ</span>
                            <strong>{(student as any)?.groupName}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Watermark */}
                  <div className={styles.cardWatermark}>
                    <img src="/logob.svg" alt="" />
                  </div>
                </article>
              ))}
            </section>
          ))}
      </div>
    </div>
  );
};

export default ExamSeatCards;

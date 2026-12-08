import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FaSearch,
  FaTrash,
  FaPrint,
  FaUser,
  FaFilter,
  FaRedo,
  FaEdit,
  FaInfoCircle,
  FaCalendarAlt,
} from "react-icons/fa";
import { MdClass } from "react-icons/md";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure"; // Adjust path if needed
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

// Type based on your backend
interface Student {
  _id: string;
  studentID: string;
  section: "primary" | "higher";
  studentName: string;
  className: string;
  classRoll: string;
  groupName?: string;
  dateOfBirth: string;
  mobileNo: number;
  gender: string;
  image: string;
  religion: string;
  session: string;
  fatherName: string;
  motherName: string;
  birthRegNo?: string;
  address?: string;
  bloodGroup: "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-";
}

const AllStudents: React.FC = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Available academic years (Last 5 years including current)
  const academicYears = Array.from({ length: 6 }, (_, i) =>
    (new Date().getFullYear() + 1 - i).toString(),
  );

  // Filter States
  const [filters, setFilters] = useState({
    className: "",
    session: new Date().getFullYear().toString(), // ✅ Default to current year
    gender: "all",
    religion: "all",
    searchQuery: "",
  });

  // State to trigger the fetch (Search button)
  const [searchParams, setSearchParams] = useState<any>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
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

  // Fetch Students
  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students", searchParams],
    queryFn: async () => {
      if (!searchParams) return [];
      const { data } = await axiosSecure.get("/api/students", {
        params: searchParams,
      });
      return data.data || [];
    },
    enabled: !!searchParams, // Only fetch if searchParams is set
  });

  // ✅ 2. Sort students by roll before rendering
  const sortedStudents = [...students].sort((a, b) => {
    const rollA = parseInt(a.classRoll) || 0;
    const rollB = parseInt(b.classRoll) || 0;
    return rollA - rollB;
  });

  // Handle Search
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

  // Handle Remove All Filters
  const handleRemoveFilters = () => {
    setFilters({
      className: "",
      session: new Date().getFullYear().toString(),
      gender: "all",
      religion: "all",
      searchQuery: "",
    });
    setSearchParams(null); // This clears the table
  };

  // Delete Mutation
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

  // Print Function
  const handlePrint = () => {
    if (students.length === 0) {
      Swal.fire("সতর্কতা!", "প্রিন্ট করার জন্য কোনো ডাটা নেই।", "warning");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      Swal.fire("ত্রুটি!", "পপ-আপ ব্লকার বন্ধ করুন।", "error");
      return;
    }

    // ✅ 1. Sort students by Class Roll (1 to further)
    const sortedStudents = [...students].sort((a, b) => {
      const rollA = parseInt(a.classRoll) || 0;
      const rollB = parseInt(b.classRoll) || 0;
      return rollA - rollB;
    });

    // ✅ 2. Generate Table Rows (Skipping Serial No)
    const tableRows = sortedStudents
      .map((stu) => {
        // Format DOB nicely (e.g., 24 Nov 2019) if it exists
        const formattedDOB = stu.dateOfBirth
          ? new Date(stu.dateOfBirth).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "N/A";

        return `
      <tr>
        <td style="font-weight: bold;">${stu.classRoll}</td>
        <td style="text-align: left; font-weight: bold;">${stu.studentName}</td>
        <td style="text-align: left;">${stu.fatherName || "N/A"}</td>
        <td style="text-align: left;">${stu.motherName || "N/A"}</td>
        <td>${formattedDOB}</td>
        <td>0${stu.mobileNo || "N/A"}</td>
      </tr>
    `;
      })
      .join("");

    // ✅ 3. Construct HTML with School Header, Watermark, and Signatures
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>শিক্ষার্থী তালিকা - ${filters.className} (${filters.session})</title>
        <style>
          @page { size: A4 landscape; margin: 10mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body { 
            font-family: 'Nikosh', 'Siyam Rupali', Arial, sans-serif; 
            background: white; 
            position: relative; 
            color: #000;
            padding: 20px;
          }

          /* Watermark */
          .watermark {
            position: fixed;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.1;
            z-index: -1;
            width: 500px; /* Larger watermark for landscape */
          }

          /* Header */
          .header {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 20px;
            border-bottom: 2px solid #166534;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header-logo { height: 80px; }
          .header-text { text-align: center; }
          .header-text h1 { font-size: 28px; font-weight: bold; color: #166534; }
          .header-text p { font-size: 14px; color: #555; margin-top: 4px; }
          
          /* Info Text */
          .info-text {
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 15px;
            color: #333;
          }

          /* Table */
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 10px; 
            background: rgba(255,255,255,0.9);
          }
          th, td { 
            border: 1px solid #166534; 
            padding: 10px 8px; 
            text-align: center; 
            font-size: 14px; 
          }
          th { 
            background-color: #f0fdf4; /* Light green background */
            color: #166534;
            font-weight: bold;
          }

          /* Signatures */
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 60px;
            padding: 0 50px;
          }
          .sig-box {
            text-align: center;
            width: 200px;
          }
          .sig-line {
            border-top: 1px solid #000;
            margin-bottom: 8px;
          }
          .sig-text { 
            font-size: 14px; 
            font-weight: bold; 
          }
        </style>
      </head>
      <body>
        <!-- Watermark -->
        <img src="/logob.png" class="watermark" alt="Watermark" />

        <!-- Header -->
        <div class="header">
          <img src="/logob.png" class="header-logo" alt="Logo" />
          <div class="header-text">
            <h1>শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</h1>
            <p>১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম || স্থাপিত: ২০০৪</p>
          </div>
        </div>

        <!-- Title & Info -->
        <div class="info-text">
          শিক্ষার্থী তালিকা | শ্রেণি: ${filters.className} | শিক্ষাবর্ষ: ${filters.session} | মোট শিক্ষার্থী: ${students.length} জন
        </div>

        <!-- Table -->
        <table>
          <thead>
            <tr>
              <th width="8%">রোল</th>
              <th width="22%">শিক্ষার্থীর নাম</th>
              <th width="20%">পিতার নাম</th>
              <th width="20%">মাতার নাম</th>
              <th width="15%">জন্ম তারিখ</th>
              <th width="15%">মোবাইল নম্বর</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <!-- Signatures -->
        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">শ্রেণি শিক্ষক</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">প্রধান শিক্ষক</div>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  return (
    <div className={styles.studentListPage}>
      {/* ========== HERO SECTION (Matches AddStudent) ========== */}
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>শিক্ষার্থী তালিকা</h1>
        <p className={styles.heroSubtitle}>
          ফিল্টার ব্যবহার করে শিক্ষার্থীদের তথ্য খুঁজুন এবং ব্যবস্থাপনা করুন
        </p>
        <div className={styles.heroDecor}></div>
      </div>

      {/* ========== FILTER SECTION ========== */}
      <div className={styles.filterSection}>
        <div className={styles.filterCard}>
          <h3 className={styles.filterTitle}>
            <FaFilter /> ফিল্টার ও সার্চ
          </h3>

          <div className={styles.filterGrid}>
            <div className={styles.filterGroup}>
              <label>
                <MdClass /> শ্রেণি <span className={styles.required}>*</span>
              </label>
              <select
                value={filters.className}
                onChange={(e) =>
                  setFilters({ ...filters, className: e.target.value })
                }
                className={styles.filterSelect}
              >
                <option value="">-- শ্রেণি নির্বাচন করুন --</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label>
                <FaCalendarAlt /> শিক্ষাবর্ষ{" "}
                <span className={styles.required}>*</span>
              </label>
              <select
                value={filters.session}
                onChange={(e) =>
                  setFilters({ ...filters, session: e.target.value })
                }
                className={styles.filterSelect}
              >
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label>
                <FaUser /> লিঙ্গ
              </label>
              <select
                value={filters.gender}
                onChange={(e) =>
                  setFilters({ ...filters, gender: e.target.value })
                }
                className={styles.filterSelect}
              >
                <option value="all">সবাই</option>
                <option value="Male">ছেলে</option>
                <option value="Female">মেয়ে</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label>
                <FaInfoCircle /> ধর্ম
              </label>
              <select
                value={filters.religion}
                onChange={(e) =>
                  setFilters({ ...filters, religion: e.target.value })
                }
                className={styles.filterSelect}
              >
                <option value="all">সবাই</option>
                <option value="Islam">ইসলাম</option>
                <option value="Hindu">হিন্দু</option>
                <option value="Christian">খ্রিস্টান</option>
                <option value="Buddhist">বৌদ্ধ</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label>
                <FaSearch /> সার্চ (আইডি / রোল / নাম)
              </label>
              <input
                type="text"
                placeholder="যেমন: SN-2026-0001 বা Rahim"
                value={filters.searchQuery}
                onChange={(e) =>
                  setFilters({ ...filters, searchQuery: e.target.value })
                }
                className={styles.filterInput}
              />
            </div>
          </div>

          <div className={styles.filterActions}>
            <button className={styles.searchBtn} onClick={handleSearch}>
              <FaSearch /> খুঁজুন
            </button>
            <button className={styles.clearBtn} onClick={handleRemoveFilters}>
              <FaRedo /> ফিল্টার মুছুন
            </button>
          </div>
        </div>
      </div>

      {/* ========== RESULTS SECTION ========== */}
      {searchParams && (
        <div className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <h3>
              শ্রেণি: {filters.className} | শিক্ষাবর্ষ: {filters.session}
              <span className={styles.resultCount}>
                {students.length} জন শিক্ষার্থী
              </span>
            </h3>

            <button className={styles.printBtnTop} onClick={handlePrint}>
              <FaPrint /> তালিকা প্রিন্ট
            </button>
          </div>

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
                    {sortedStudents.map((student: Student) => (
                      <tr key={student._id}>
                        <td className={styles.imgCell}>
                          <img
                            src={
                              student.image ||
                              "https://i.ibb.co.com/V0jk4tCT/images.png"
                            }
                            alt="Student"
                            className={styles.studentImg}
                          />
                        </td>
                        <td className={styles.rollCell}>{student.classRoll}</td>
                        <td className={styles.nameCell}>
                          {student.studentName} <br />
                          <small>{student.studentID}</small>
                        </td>
                        <td>
                          {student.dateOfBirth &&
                            format(
                              new Date(student.dateOfBirth),
                              "dd MMM yyyy",
                            )}
                        </td>
                        <td>0{student.mobileNo}</td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button
                              className={styles.detailsBtn}
                              title="বিস্তারিত দেখুন"
                              onClick={() => setSelectedStudent(student)}
                            >
                              <FaInfoCircle />
                            </button>
                            <button
                              className={styles.editBtn}
                              title="তথ্য আপডেট করুন"
                              onClick={() =>
                                navigate(
                                  `/dashboard/update-student/${student.studentID}`,
                                )
                              }
                            >
                              <FaEdit />
                            </button>
                            <button
                              className={styles.deleteBtn}
                              title="মুছে ফেলুন"
                              onClick={() => handleDelete(student)}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========== STUDENT DETAILS MODAL ========== */}
      {selectedStudent && (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 🟢 Golden-Green Header */}
            <div className={styles.modalHeader}>
              <div className={styles.headerTitle}>
                <FaInfoCircle /> শিক্ষার্থীর বিস্তারিত
              </div>
              <button
                className={styles.closeBtn}
                onClick={() => setSelectedStudent(null)}
              >
                &times;
              </button>
            </div>

            {/* 👤 Hero Profile Section */}
            <div className={styles.modalHero}>
              <div className={styles.imageFrame}>
                <img
                  src={
                    selectedStudent.image ||
                    "https://i.ibb.co.com/V0jk4tCT/images.png"
                  }
                  alt="Student"
                />
              </div>
              <div className={styles.heroInfo}>
                <h2>{selectedStudent.studentName}</h2>
                <div className={styles.badgeRow}>
                  <span className={styles.idBadge}>
                    আইডি: {selectedStudent.studentID}
                  </span>
                  <span className={styles.classBadge}>
                    শ্রেণি: {selectedStudent.className} | রোল:{" "}
                    {selectedStudent.classRoll}
                  </span>
                </div>
              </div>
            </div>

            {/* 📊 Details Grid */}
            <div className={styles.modalBody}>
              <div className={styles.detailsGrid}>
                <div className={styles.detailCard}>
                  <span className={styles.detailLabel}>পিতার নাম</span>
                  <span className={styles.detailValue}>
                    {selectedStudent.fatherName}
                  </span>
                </div>
                <div className={styles.detailCard}>
                  <span className={styles.detailLabel}>মাতার নাম</span>
                  <span className={styles.detailValue}>
                    {selectedStudent.motherName}
                  </span>
                </div>

                {/* ✅ DOB formatted here */}
                <div className={styles.detailCard}>
                  <span className={styles.detailLabel}>জন্ম তারিখ</span>
                  <span className={styles.detailValue}>
                    {selectedStudent.dateOfBirth
                      ? format(
                          new Date(selectedStudent.dateOfBirth),
                          "dd MMM yyyy",
                        )
                      : "প্রযোজ্য নয়"}
                  </span>
                </div>

                <div className={styles.detailCard}>
                  <span className={styles.detailLabel}>মোবাইল নম্বর</span>
                  <span className={styles.detailValue}>
                    +0880{selectedStudent.mobileNo}
                  </span>
                </div>
                <div className={styles.detailCard}>
                  <span className={styles.detailLabel}>জন্ম নিবন্ধন নং</span>
                  <span className={styles.detailValue}>
                    {selectedStudent.birthRegNo || "প্রযোজ্য নয়"}
                  </span>
                </div>
                <div className={styles.detailCard}>
                  <span className={styles.detailLabel}>বিভাগ</span>
                  <span className={styles.detailValue}>
                    {selectedStudent.groupName || "প্রযোজ্য নয়"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllStudents;

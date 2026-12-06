import React, { useState } from "react";
import {
  FaSearch,
  FaUserGraduate,
  FaCalendarAlt,
  FaSave,
  FaInfoCircle,
  FaPlus,
} from "react-icons/fa";
import { MdClass, MdSubject } from "react-icons/md";
import styles from "../../../styles/DashboardPages/CreateResult.module.scss";
import type {
  StudentSearchResult,
  ExamInfo,
  SubjectWithMarks,
  SubjectMarksEntry,
  GradeResult,
} from "../../../types/ResultTypes";
import Swal from "sweetalert2";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import SubjectMarksInput from "../../../components/DashboardComponents/SubjectsMarksInputs";

const CreateResult: React.FC = () => {
  // ==================== STATE MANAGEMENT ====================
  const axiosSecure = useAxiosSecure();

  // Search state
  const [searchType, setSearchType] = useState<"roll" | "studentId">("roll");
  const [searchClass, setSearchClass] = useState("");
  const [searchRoll, setSearchRoll] = useState("");
  const [searchStudentId, setSearchStudentId] = useState("");
  const [searchGroup, setSearchGroup] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Found data
  const [foundStudent, setFoundStudent] = useState<StudentSearchResult | null>(
    null,
  );
  const [availableExams, setAvailableExams] = useState<ExamInfo[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamInfo | null>(null);
  const [classSubjects, setClassSubjects] = useState<SubjectWithMarks[]>([]);

  // Form data (Behavioral)
  const [attendanceDays, setAttendanceDays] = useState({
    present: 0,
    total: 0,
  });
  const [meetingAttendance, setMeetingAttendance] = useState({
    attended: 0,
    total: 0,
  });
  const [feeMonths, setFeeMonths] = useState({ paid: 0, total: 0 });
  const [disciplineMarks, setDisciplineMarks] = useState(5);

  // Form data (Subjects)
  const [subjectMarks, setSubjectMarks] = useState<SubjectMarksEntry[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<"search" | "marks">("search");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ==================== HELPER FUNCTIONS ====================
  const calculateGrade = (percentage: number): GradeResult => {
    if (percentage >= 80)
      return {
        obtained: 0,
        max: 0,
        percentage,
        grade: "A+",
        gpa: 5.0,
        isPassed: true,
      };
    if (percentage >= 70)
      return {
        obtained: 0,
        max: 0,
        percentage,
        grade: "A",
        gpa: 4.0,
        isPassed: true,
      };
    if (percentage >= 60)
      return {
        obtained: 0,
        max: 0,
        percentage,
        grade: "A-",
        gpa: 3.5,
        isPassed: true,
      };
    if (percentage >= 50)
      return {
        obtained: 0,
        max: 0,
        percentage,
        grade: "B",
        gpa: 3.0,
        isPassed: true,
      };
    if (percentage >= 40)
      return {
        obtained: 0,
        max: 0,
        percentage,
        grade: "C",
        gpa: 2.0,
        isPassed: true,
      };
    if (percentage >= 33)
      return {
        obtained: 0,
        max: 0,
        percentage,
        grade: "D",
        gpa: 1.0,
        isPassed: true,
      };
    return {
      obtained: 0,
      max: 0,
      percentage,
      grade: "F",
      gpa: 0.0,
      isPassed: false,
    };
  };

  // ==================== HANDLERS ====================
  const handleSearch = async () => {
    if (searchType === "roll") {
      if (!searchClass)
        return Swal.fire("সতর্কতা!", "দয়া করে ক্লাস নির্বাচন করুন", "warning");
      if (!searchRoll)
        return Swal.fire("সতর্কতা!", "দয়া করে রোল নম্বর দিন", "warning");

      // ✅ ক্লাস ৯ বা ১০ হলে গ্রুপ বাধ্যতামূলক
      if (
        (searchClass === "class-9" || searchClass === "class-10") &&
        !searchGroup
      ) {
        return Swal.fire(
          "সতর্কতা!",
          "৯ম ও ১০ম শ্রেণির জন্য গ্রুপ নির্বাচন করুন",
          "warning",
        );
      }
    } else {
      if (!searchStudentId)
        return Swal.fire("সতর্কতা!", "দয়া করে শিক্ষার্থী আইডি দিন", "warning");
    }

    setIsSearching(true);

    try {
      let response;
      if (searchType === "roll") {
        const classMap: Record<string, string> = {
          play: "Play",
          nursery: "Nursery",
          "class-1": "1",
          "class-2": "2",
          "class-3": "3",
          "class-4": "4",
          "class-5": "5",
          "class-6": "6",
          "class-7": "7",
          "class-8": "8",
          "class-9": "9",
          "class-10": "10",
        };
        const className = classMap[searchClass];

        response = await axiosSecure.get("/api/result/student-data", {
          params: {
            className,
            classRoll: searchRoll,
            academicYear: new Date().getFullYear().toString(),
            group: searchGroup || undefined,
          },
        });
      } else {
        response = await axiosSecure.get("/api/result/student-data", {
          params: { studentId: searchStudentId },
        });
      }

      setFoundStudent(response.data.data);

      // ✅ স্টুডেন্টের section বের করা
      const isPrimaryClass = [
        "Play",
        "Nursery",
        "1",
        "2",
        "3",
        "4",
        "5",
      ].includes(response.data.data.className);
      const studentSection = isPrimaryClass ? "primary" : "higher";

      // ✅ section পাস করে এক্সাম আনা
      const examsResponse = await axiosSecure.get("/api/exams/class", {
        params: {
          section: studentSection, // 👈 section পাঠানো হলো
          academicYear: new Date().getFullYear().toString(),
        },
      });

      setAvailableExams(examsResponse.data.data);
      setActiveTab("marks");
    } catch (error: any) {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "শিক্ষার্থী খুঁজে পাওয়া যায়নি",
        "error",
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleExamSelect = async (exam: ExamInfo) => {
    setSelectedExam(exam);
    // ✅ || 0 দেওয়া হলো যাতে হাই স্কুলের ক্ষেত্রে NaN না আসে
    setAttendanceDays({ present: 0, total: exam.totalWorkdays || 0 });
    setMeetingAttendance({
      attended: 0,
      total: exam.totalGuardianMeetings || 0,
    });
    setFeeMonths({ paid: 0, total: exam.feeMonths || 0 });
    setDisciplineMarks(5);

    if (!foundStudent?.section) {
      const isPrimaryClass = [
        "Play",
        "Nursery",
        "1",
        "2",
        "3",
        "4",
        "5",
      ].includes(foundStudent?.className || "");
      setFoundStudent((prev) =>
        prev
          ? { ...prev, section: isPrimaryClass ? "primary" : "higher" }
          : null,
      );
    }

    try {
      // ✅ গ্রুপ পাস করা হলো ৯ম-১০ম এর জন্য
      const subjectsResponse = await axiosSecure.get(
        `/api/subjects/class/${foundStudent?.classId}/subjects/${exam.academicYear}?group=${foundStudent?.group || ""}`,
      );
      const subjects = subjectsResponse.data.data;

      setClassSubjects(subjects);

      // ✅ নতুন markDistribution অনুযায়ী স্টেট ইনিশিয়ালাইজ
      const initialMarks: SubjectMarksEntry[] = subjects.map((sub: any) => ({
        subjectId: sub._id,
        obtainedWritten: 0,
        obtainedMcq: 0,
        obtainedPractical: 0,
      }));
      setSubjectMarks(initialMarks);
    } catch (error: any) {
      console.error("Failed to fetch class subjects:", error);
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "বিষয় তথ্য আনতে ব্যর্থ হয়েছে",
        "error",
      );
      setClassSubjects([]);
    }
  };

  const updateSubjectMark = (
    subjectId: string,
    field: keyof SubjectMarksEntry,
    value: number,
  ) => {
    setSubjectMarks((prev) =>
      prev.map((mark) =>
        mark.subjectId === subjectId ? { ...mark, [field]: value } : mark,
      ),
    );
  };

  // ==================== SUMMARY CALCULATION ====================
  const calculateTotalSummary = () => {
    const isPrimary = foundStudent?.section === "primary";

    // বিহেভিওরাল মার্ক শুধু প্রাইমারির জন্য
    let globalBehavioralTotal = 0;
    let attendanceMark = 0,
      meetingMark = 0,
      feeMark = 0,
      disciplineMark = 0;

    if (isPrimary) {
      attendanceMark =
        attendanceDays.total > 0
          ? Math.round((attendanceDays.present / attendanceDays.total) * 5)
          : 0;
      meetingMark =
        meetingAttendance.total > 0
          ? Math.round(
              (meetingAttendance.attended / meetingAttendance.total) * 5,
            )
          : 0;
      feeMark =
        feeMonths.total > 0
          ? Math.round((feeMonths.paid / feeMonths.total) * 5)
          : 0;
      disciplineMark = Math.round(disciplineMarks);
      globalBehavioralTotal =
        attendanceMark + meetingMark + feeMark + disciplineMark;
    }

    let totalObtained = 0;
    let totalMax = 0;
    let hasAnyFailed = false;
    let totalGPAFromPassed = 0;
    let passedSubjectCount = 0;

    for (const mark of subjectMarks) {
      const subject = classSubjects.find((s) => s._id === mark.subjectId);
      if (subject) {
        // ✅ একাডেমিক = Written + MCQ + Practical
        const obtainedAcademic =
          (mark.obtainedWritten || 0) +
          (mark.obtainedMcq || 0) +
          (mark.obtainedPractical || 0);

        // ✅ বিহেভিওরাল (যদি সাবজেক্টে behavioral > 0 থাকে)
        const obtainedBehavioral =
          subject.markDistribution.behavioral > 0 ? globalBehavioralTotal : 0;

        const subjectTotal = obtainedAcademic + obtainedBehavioral;
        const passMarks = Math.ceil((subject.totalMarks * 33) / 100);
        const isPassed = subjectTotal >= passMarks;

        totalObtained += subjectTotal;
        totalMax += subject.totalMarks;

        if (!isPassed) {
          hasAnyFailed = true;
        } else {
          const percentage = Math.round(
            (subjectTotal / subject.totalMarks) * 100,
          );
          const grade = calculateGrade(percentage);
          totalGPAFromPassed += grade.gpa;
          passedSubjectCount++;
        }
      }
    }

    const overallPercentage =
      totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
    const overallGrade = calculateGrade(overallPercentage);
    const isOverallPassed = !hasAnyFailed;

    let finalGrade = "F";
    let averageGPA = 0;

    if (isOverallPassed && passedSubjectCount > 0) {
      averageGPA = totalGPAFromPassed / passedSubjectCount;
      if (averageGPA >= 5.0) finalGrade = "A+";
      else if (averageGPA >= 4.0) finalGrade = "A";
      else if (averageGPA >= 3.5) finalGrade = "A-";
      else if (averageGPA >= 3.0) finalGrade = "B";
      else if (averageGPA >= 2.0) finalGrade = "C";
      else if (averageGPA >= 1.0) finalGrade = "D";
    }

    return {
      totalObtained,
      totalMax,
      percentage: overallPercentage,
      overallGrade,
      averageGPA,
      finalGrade,
      isPassed: isOverallPassed,
      hasAnyFailed,
      globalBehavioralTotal,
      behavioralBreakdown: {
        attendanceMark,
        meetingMark,
        feeMark,
        disciplineMark,
      },
    };
  };

  const summary = calculateTotalSummary();

  // ==================== SUBMIT ====================
  const handleSubmit = async () => {
    if (!foundStudent || !selectedExam) {
      return Swal.fire(
        "ত্রুটি!",
        "শিক্ষার্থী বা পরীক্ষা নির্বাচন করেননি",
        "error",
      );
    }
    const isPrimaryClass = [
      "Play",
      "Nursery",
      "1",
      "2",
      "3",
      "4",
      "5",
    ].includes(foundStudent.className);

    // ✅ ভ্যালিডেশন (প্রাইমারি হলে বিহেভিওরাল চেক)
    if (isPrimaryClass) {
      if (
        attendanceDays.present < 0 ||
        attendanceDays.present > attendanceDays.total
      ) {
        return Swal.fire("ত্রুটি!", "উপস্থিতির সংখ্যা সঠিক নয়", "error");
      }
      if (
        meetingAttendance.attended < 0 ||
        meetingAttendance.attended > meetingAttendance.total
      ) {
        return Swal.fire("ত্রুটি!", "অভিভাবক সভার তথ্য সঠিক নয়", "error");
      }
      if (feeMonths.paid < 0 || feeMonths.paid > feeMonths.total) {
        return Swal.fire("ত্রুটি!", "ফি প্রদানের তথ্য সঠিক নয়", "error");
      }
      if (disciplineMarks < 0 || disciplineMarks > 5) {
        return Swal.fire("ত্রুটি!", "শৃঙ্খলা মার্ক সঠিক নয়", "error");
      }
    }

    // ✅ সাবজেক্ট ভ্যালিডেশন
    for (const mark of subjectMarks) {
      const subject = classSubjects.find((s) => s._id === mark.subjectId);
      if (subject) {
        if (
          mark.obtainedWritten < 0 ||
          mark.obtainedWritten > subject.markDistribution.written
        ) {
          return Swal.fire(
            "ত্রুটি!",
            `${subject.nameBn} এর লিখিত নম্বর সঠিক নয় (০-${subject.markDistribution.written})`,
            "error",
          );
        }
        if (
          subject.markDistribution.mcq > 0 &&
          (mark.obtainedMcq < 0 ||
            mark.obtainedMcq > subject.markDistribution.mcq)
        ) {
          return Swal.fire(
            "ত্রুটি!",
            `${subject.nameBn} এর MCQ নম্বর সঠিক নয় (০-${subject.markDistribution.mcq})`,
            "error",
          );
        }
        if (
          subject.markDistribution.practical > 0 &&
          (mark.obtainedPractical < 0 ||
            mark.obtainedPractical > subject.markDistribution.practical)
        ) {
          return Swal.fire(
            "ত্রুটি!",
            `${subject.nameBn} এর ব্যবহারিক নম্বর সঠিক নয় (০-${subject.markDistribution.practical})`,
            "error",
          );
        }
      }
    }

    // ✅ Payload তৈরি
    const submitData: any = {
      studentId: foundStudent._id,
      examId: selectedExam._id,
      classId: foundStudent.classId,
      academicYear: selectedExam.academicYear,
      subjects: subjectMarks.map((mark) => ({
        subjectId: mark.subjectId,
        obtainedWritten: mark.obtainedWritten || 0,
        obtainedMcq: mark.obtainedMcq || 0,
        obtainedPractical: mark.obtainedPractical || 0,
      })),
    };

    // ✅ প্রাইমারি হলে বিহেভিওরাল ডাটা যোগ করুন
    if (isPrimaryClass) {
      submitData.attendance = {
        present: attendanceDays.present,
        total: attendanceDays.total,
      };
      submitData.meetings = {
        attended: meetingAttendance.attended,
        total: meetingAttendance.total,
      };
      submitData.fees = { paid: feeMonths.paid, total: feeMonths.total };
      submitData.discipline = { obtained: disciplineMarks, total: 5 };
    }

    // ✅ ৯ম-১০ম এর জন্য গ্রুপ
    if (foundStudent.group) {
      submitData.group = foundStudent.group;
    }

    setIsSubmitting(true);

    try {
      const response = await axiosSecure.post("/api/result/create", submitData);

      if (response.data.success) {
        Swal.fire({
          title: "সফল!",
          text: "ফলাফল সফলভাবে সংরক্ষণ করা হয়েছে",
          icon: "success",
          confirmButtonColor: "#16a34a",
        }).then(() => resetForm());
      }
    } catch (error: any) {
      Swal.fire({
        title: "ত্রুটি!",
        text:
          error.response?.data?.message || "ফলাফল সংরক্ষণ করতে ব্যর্থ হয়েছে",
        icon: "error",
        confirmButtonColor: "#16a34a",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSearchType("roll");
    setSearchClass("");
    setSearchRoll("");
    setSearchStudentId("");
    setFoundStudent(null);
    setAvailableExams([]);
    setSelectedExam(null);
    setClassSubjects([]);
    setAttendanceDays({ present: 0, total: 0 });
    setMeetingAttendance({ attended: 0, total: 0 });
    setFeeMonths({ paid: 0, total: 0 });
    setSubjectMarks([]);
    setActiveTab("search");
    setIsSubmitting(false);
  };

  return (
    <>
      <div className={styles.createResult}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <FaUserGraduate />
            </div>
            <div>
              <h1 className={styles.pageTitle}>ফলাফল তৈরি করুন</h1>
              <p className={styles.pageSubtitle}>
                শিক্ষার্থীর ফলাফল তৈরি করতে নিচের ধাপগুলো অনুসরণ করুন
              </p>
            </div>
            {(foundStudent || selectedExam || subjectMarks.length > 0) && (
              <button className={styles.resetTopBtn} onClick={resetForm}>
                <FaPlus /> নতুন ফলাফল তৈরি
              </button>
            )}
          </div>
        </div>

        {/* Step Indicator */}
        <div className={styles.stepIndicator}>
          <div
            className={`${styles.step} ${activeTab === "search" ? styles.active : styles.completed}`}
          >
            <div className={styles.stepNumber}>১</div>
            <div className={styles.stepLabel}>শিক্ষার্থী অনুসন্ধান</div>
          </div>
          <div className={styles.stepLine}></div>
          <div
            className={`${styles.step} ${activeTab === "marks" ? styles.active : ""}`}
          >
            <div className={styles.stepNumber}>২</div>
            <div className={styles.stepLabel}>ফলাফল দিন</div>
          </div>
          <div className={styles.stepLine}></div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>৩</div>
            <div className={styles.stepLabel}>সংরক্ষণ করুন</div>
          </div>
        </div>

        {/* Step 1: Search Student */}

        {activeTab === "search" && (
          <div className={styles.searchSection}>
            <div className={styles.searchCard}>
              <h3 className={styles.sectionTitle}>
                <FaSearch /> শিক্ষার্থী খুঁজুন
              </h3>

              {/* Search Type Toggle */}
              <div className={styles.searchTypeToggle}>
                <button
                  className={`${styles.toggleBtn} ${searchType === "roll" ? styles.active : ""}`}
                  onClick={() => setSearchType("roll")}
                >
                  রোল নং দিয়ে
                </button>
                <button
                  className={`${styles.toggleBtn} ${searchType === "studentId" ? styles.active : ""}`}
                  onClick={() => setSearchType("studentId")}
                >
                  আইডি দিয়ে
                </button>
              </div>

              {/* Search Form */}
              {searchType === "roll" ? (
                <div className={styles.searchForm}>
                  <div className={styles.formGroup}>
                    <label>ক্লাস নির্বাচন করুন</label>
                    <select
                      className={styles.selectInput}
                      value={searchClass}
                      onChange={(e) => {
                        setSearchClass(e.target.value);
                        setSearchGroup(""); // ✅ ক্লাস চেঞ্জ হলে গ্রুপ রিসেট
                      }}
                    >
                      <option value="">-- ক্লাস নির্বাচন করুন --</option>
                      <option value="play">Play</option>
                      <option value="nursery">Nursery</option>
                      <option value="class-1">Class 1</option>
                      <option value="class-2">Class 2</option>
                      <option value="class-3">Class 3</option>
                      <option value="class-4">Class 4</option>
                      <option value="class-5">Class 5</option>
                      <option value="class-6">Class 6</option>
                      <option value="class-7">Class 7</option>
                      <option value="class-8">Class 8</option>
                      <option value="class-9">Class 9</option>
                      <option value="class-10">Class 10</option>
                    </select>
                  </div>

                  {/* ✅ ক্লাস ৯ বা ১০ হলে গ্রুপ ড্রপডাউন দেখাবে */}
                  {(searchClass === "class-9" ||
                    searchClass === "class-10") && (
                    <div className={styles.formGroup}>
                      <label>গ্রুপ নির্বাচন করুন</label>
                      <select
                        className={styles.selectInput}
                        value={searchGroup}
                        onChange={(e) => setSearchGroup(e.target.value)}
                      >
                        <option value="">-- গ্রুপ নির্বাচন করুন --</option>
                        <option value="Science">বিজ্ঞান (Science)</option>
                        <option value="Commerce">
                          ব্যবসায় শিক্ষা (Commerce)
                        </option>
                        <option value="Arts">মানবিক (Arts)</option>
                      </select>
                    </div>
                  )}

                  <div className={styles.formGroup}>
                    <label>রোল নম্বর</label>
                    <input
                      type="number"
                      className={styles.textInput}
                      placeholder="যেমন: ১৫"
                      value={searchRoll}
                      onChange={(e) => setSearchRoll(e.target.value)}
                    />
                  </div>
                  <button
                    className={styles.searchBtn}
                    onClick={handleSearch}
                    disabled={
                      !searchClass ||
                      !searchRoll ||
                      isSearching ||
                      ((searchClass === "class-9" ||
                        searchClass === "class-10") &&
                        !searchGroup)
                    }
                  >
                    {isSearching ? (
                      "অনুসন্ধান হচ্ছে..."
                    ) : (
                      <>
                        <FaSearch /> অনুসন্ধান
                      </>
                    )}
                  </button>
                </div>
              ) : (
                // ID দিয়ে সার্চ আগের মতোই থাকবে
                <div className={styles.searchForm}>
                  <div className={styles.formGroup}>
                    <label>শিক্ষার্থীর আইডি</label>
                    <input
                      type="text"
                      className={styles.textInput}
                      placeholder="যেমন: SN-2026-0001"
                      value={searchStudentId}
                      onChange={(e) => setSearchStudentId(e.target.value)}
                    />
                  </div>
                  <button
                    className={styles.searchBtn}
                    onClick={handleSearch}
                    disabled={!searchStudentId || isSearching}
                  >
                    {isSearching ? (
                      "অনুসন্ধান হচ্ছে..."
                    ) : (
                      <>
                        <FaSearch /> অনুসন্ধান
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Enter Results */}
        {activeTab === "marks" && foundStudent && (
          <div className={styles.marksSection}>
            {/* Student & Exam Info Card */}
            <div className={styles.infoCard}>
              <div className={styles.infoRow}>
                <div className={styles.infoItem}>
                  <FaUserGraduate className={styles.infoIcon} />
                  <div>
                    <label>শিক্ষার্থীর নাম</label>
                    <span>{foundStudent.studentName}</span>
                  </div>
                </div>
                <div className={styles.infoItem}>
                  <MdClass className={styles.infoIcon} />
                  <div>
                    <label>শ্রেণি ও রোল</label>
                    <span>
                      {foundStudent.className} - রোল: {foundStudent.classRoll}
                    </span>
                  </div>
                </div>
                <div className={styles.infoItem}>
                  <FaCalendarAlt className={styles.infoIcon} />
                  <div>
                    <label>শিক্ষার্থী আইডি</label>
                    <span>{foundStudent.studentID}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Exam Selection */}
            <div className={styles.examCard}>
              <h3 className={styles.sectionTitle}>
                <FaCalendarAlt /> পরীক্ষা নির্বাচন করুন
              </h3>
              <div className={styles.examList}>
                {availableExams.map((exam) => (
                  <button
                    key={exam._id}
                    className={`${styles.examBtn} ${selectedExam?._id === exam._id ? styles.selected : ""}`}
                    onClick={() => handleExamSelect(exam)}
                  >
                    <div className={styles.examName}>{exam.name} Exam</div>
                    <div className={styles.examYear}>{exam.academicYear}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* ✅ Behavioral Marks Section (Only Primary) */}
            {selectedExam &&
              ["Play", "Nursery", "1", "2", "3", "4", "5"].includes(
                foundStudent.className,
              ) && (
                <div className={styles.behavioralCard}>
                  <h3 className={styles.sectionTitle}>
                    <FaInfoCircle /> আচরণগত মূল্যায়ন (সর্বোচ্চ ২০ মার্ক)
                  </h3>
                  <div className={styles.behavioralGrid}>
                    {/* Attendance */}
                    <div className={styles.behavioralItem}>
                      <label>📅 উপস্থিতি</label>
                      <div className={styles.rangeInput}>
                        <input
                          type="number"
                          min={0}
                          max={attendanceDays.total}
                          value={attendanceDays.present}
                          onChange={(e) => {
                            let value = Number(e.target.value);
                            if (value < 0) value = 0;
                            if (value > attendanceDays.total)
                              value = attendanceDays.total;
                            setAttendanceDays({
                              ...attendanceDays,
                              present: value,
                            });
                          }}
                        />
                        <span>/ {attendanceDays.total} দিন</span>
                      </div>
                      <span className={styles.marksPreview}>
                        মার্ক:{" "}
                        {(
                          (attendanceDays.present /
                            (attendanceDays.total || 1)) *
                            5 || 0
                        ).toFixed(1)}
                        /৫
                      </span>
                    </div>

                    {/* Meetings (Fixed value to .attended) */}
                    <div className={styles.behavioralItem}>
                      <label>👪 অভিভাবক সভা</label>
                      <div className={styles.rangeInput}>
                        <input
                          type="number"
                          min={0}
                          max={meetingAttendance.total}
                          value={meetingAttendance.attended}
                          onChange={(e) => {
                            let value = Number(e.target.value);
                            if (isNaN(value)) value = 0;
                            if (value < 0) value = 0;
                            if (value > meetingAttendance.total)
                              value = meetingAttendance.total;
                            setMeetingAttendance({
                              ...meetingAttendance,
                              attended: value,
                            });
                          }}
                        />
                        <span>/ {meetingAttendance.total} টি</span>
                      </div>
                      <span className={styles.marksPreview}>
                        মার্ক:{" "}
                        {(
                          (meetingAttendance.attended /
                            (meetingAttendance.total || 1)) *
                            5 || 0
                        ).toFixed(1)}
                        /৫
                      </span>
                    </div>

                    {/* Fees (Fixed value to .paid) */}
                    <div className={styles.behavioralItem}>
                      <label>💰 ফি প্রদান</label>
                      <div className={styles.rangeInput}>
                        <input
                          type="number"
                          min={0}
                          max={feeMonths.total}
                          value={feeMonths.paid}
                          onChange={(e) => {
                            let value = Number(e.target.value);
                            if (value < 0) value = 0;
                            if (value > feeMonths.total)
                              value = feeMonths.total;
                            setFeeMonths({ ...feeMonths, paid: value });
                          }}
                        />
                        <span>/ {feeMonths.total} মাস</span>
                      </div>
                      <span className={styles.marksPreview}>
                        মার্ক:{" "}
                        {(
                          (feeMonths.paid / (feeMonths.total || 1)) * 5 || 0
                        ).toFixed(1)}
                        /৫
                      </span>
                    </div>

                    {/* Discipline */}
                    <div className={styles.behavioralItem}>
                      <label>🎯 শৃঙ্খলা</label>
                      <div className={styles.rangeInput}>
                        <input
                          type="number"
                          min={0}
                          max={5}
                          value={disciplineMarks}
                          step={0.5}
                          onChange={(e) => {
                            let value = Number(e.target.value);
                            if (isNaN(value)) value = 5;
                            if (value < 0) value = 0;
                            if (value > 5) value = 5;
                            setDisciplineMarks(value);
                          }}
                        />
                        <span>/ ৫</span>
                      </div>
                      <span className={styles.marksPreview}>
                        মার্ক: {disciplineMarks.toFixed(1)}/৫
                      </span>
                    </div>
                  </div>
                </div>
              )}

            {/* ✅ Subject Marks Entry (Dynamic) */}
            {selectedExam && (
              <div className={styles.subjectsCard}>
                <h3 className={styles.sectionTitle}>
                  <MdSubject /> বিষয়ভিত্তিক প্রাপ্ত নম্বর
                </h3>

                {classSubjects.map((subject) => {
                  const mark = subjectMarks.find(
                    (m) => m.subjectId === subject._id,
                  );
                  const dist = subject.markDistribution;

                  // Local calculation for live preview
                  const obtainedAcademic =
                    (mark?.obtainedWritten || 0) +
                    (mark?.obtainedMcq || 0) +
                    (mark?.obtainedPractical || 0);
                  const obtainedBehavioral =
                    dist.behavioral > 0 ? summary.globalBehavioralTotal : 0;
                  const obtainedTotal = obtainedAcademic + obtainedBehavioral;
                  const passMarks = Math.ceil((subject.totalMarks * 33) / 100);
                  const isPassed = obtainedTotal >= passMarks;
                  const percentage = Math.round(
                    (obtainedTotal / subject.totalMarks) * 100,
                  );
                  const grade = isPassed
                    ? calculateGrade(percentage).grade
                    : "F";
                  const gpa = isPassed ? calculateGrade(percentage).gpa : 0;

                  return (
                    <div key={subject._id} className={styles.subjectEntry}>
                      <div className={styles.subjectHeader}>
                        <div className={styles.subjectInfo}>
                          <strong>{subject.nameBn}</strong>
                          <span className={styles.subjectCode}>
                            {subject.code}
                          </span>
                        </div>
                        <div className={styles.subjectTotal}>
                          মোট: {subject.totalMarks}
                        </div>
                      </div>

                      <div className={styles.marksGrid}>
                        {/* ✅ Dynamic Inputs based on markDistribution */}
                        {dist.written > 0 && (
                          <SubjectMarksInput
                            label="লিখিত"
                            value={mark?.obtainedWritten || 0}
                            maxValue={dist.written}
                            onChange={(value) =>
                              updateSubjectMark(
                                subject._id,
                                "obtainedWritten",
                                value,
                              )
                            }
                          />
                        )}
                        {dist.mcq > 0 && (
                          <SubjectMarksInput
                            label="MCQ"
                            value={mark?.obtainedMcq || 0}
                            maxValue={dist.mcq}
                            onChange={(value) =>
                              updateSubjectMark(
                                subject._id,
                                "obtainedMcq",
                                value,
                              )
                            }
                          />
                        )}
                        {dist.practical > 0 && (
                          <SubjectMarksInput
                            label="ব্যবহারিক"
                            value={mark?.obtainedPractical || 0}
                            maxValue={dist.practical}
                            onChange={(value) =>
                              updateSubjectMark(
                                subject._id,
                                "obtainedPractical",
                                value,
                              )
                            }
                          />
                        )}

                        {/* Live Grade Preview */}
                        <div className={styles.subjectGrade}>
                          <span className={styles.gradeBadge}>{grade}</span>
                          <span className={styles.gpaBadge}>
                            জিপিএ: {gpa.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Summary Card */}
            {selectedExam && (
              <div className={styles.summaryCard}>
                <h3 className={styles.sectionTitle}>ফলাফলের সারসংক্ষেপ</h3>
                <div className={styles.summaryGrid}>
                  <div className={styles.summaryItem}>
                    <label>মোট বিষয়</label>
                    <span>{classSubjects.length} টি</span>
                  </div>
                  <div className={styles.summaryItem}>
                    <label>মোট প্রাপ্ত নম্বর</label>
                    <span>{summary.totalObtained}</span>
                  </div>
                  <div className={styles.summaryItem}>
                    <label>মোট পূর্ণমান</label>
                    <span>{summary.totalMax}</span>
                  </div>
                  <div className={styles.summaryItem}>
                    <label>শতকরা হার</label>
                    <span>{summary.percentage}%</span>
                  </div>
                  <div className={styles.summaryItem}>
                    <label>গড় জিপিএ</label>
                    <span>{summary.averageGPA?.toFixed(2) || "0.00"}</span>
                  </div>
                  <div className={styles.summaryItem}>
                    <label>চূড়ান্ত গ্রেড</label>
                    <span className={styles.finalGrade}>
                      {summary.finalGrade || "F"}
                    </span>
                  </div>
                  <div className={styles.summaryItem}>
                    <label>ফলাফল</label>
                    <span
                      className={
                        summary.isPassed ? styles.passed : styles.failed
                      }
                    >
                      {summary.isPassed ? "পাস" : "ফেল"}
                    </span>
                  </div>
                </div>

                <div className={styles.formActions}>
                  <button
                    className={styles.submitBtn}
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                  >
                    <FaSave />{" "}
                    {isSubmitting ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default CreateResult;

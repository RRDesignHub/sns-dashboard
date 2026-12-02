import React, { useState } from "react";
import { useClassSubjects } from "../../../hooks/useClassSubjects";
import { MdClass } from "react-icons/md";
import { FaTrash, FaCheckCircle, FaTimesCircle, FaSave } from "react-icons/fa";
import styles from "../../../styles/DashboardPages/AssignClassSub.module.scss";
import PageHeader from "../../../components/DashboardComponents/PageHeader";
import StatsCards from "../../../components/DashboardComponents/StatsCards";
import ClassList from "../../../components/DashboardComponents/ClassLists";
import Swal from "sweetalert2";

export interface AssignedSubject {
  subjectId: string;
  nameBn: string;
  code: string;
  totalMarks: number;
  markDistribution: {
    written: number;
    mcq: number;
    practical: number;
    behavioral: number;
  };
}

const ClassSubjectAssignment: React.FC = () => {
  const [classInfo, setClassInfo] = useState({
    classId: "",
    className: "",
    section: "primary" as "primary" | "higher",
    academicYear: new Date().getFullYear().toString(),
    group: "",
  });

  const [assignedSubjects, setAssignedSubjects] = useState<AssignedSubject[]>(
    [],
  );

  const { subjects, classConfigs, saveMutation, deleteMutation } =
    useClassSubjects();

  // ✅ ক্লাস সিলেক্ট করার ফাংশন (গ্রুপ এবং বছরসহ)
  const handleClassSelect = (classId: string, initialGroup: string = "") => {
    const primaryClasses = ["Play", "Nursery", "1", "2", "3", "4", "5"];
    const isPrimary = primaryClasses.includes(classId);

    // বর্তমান বছর
    const currentYear = new Date().getFullYear().toString();

    setClassInfo({
      classId,
      className: classId,
      section: isPrimary ? "primary" : "higher",
      academicYear: currentYear,
      group: initialGroup,
    });

    // ✅ কনফিগ খোঁজা
    const existingConfig = classConfigs.find(
      (c) =>
        c.classId === classId &&
        c.academicYear === currentYear &&
        (c.group || "") === (initialGroup || ""),
    );

    if (existingConfig) {
      setAssignedSubjects(
        existingConfig.subjects.map((s: any) => ({
          subjectId: s.subjectId._id,
          nameBn: s.subjectId.nameBn,
          code: s.subjectId.code,
          totalMarks: s.subjectId.totalMarks,
          markDistribution: s.markDistribution || {
            written: 0,
            mcq: 0,
            practical: 0,
            behavioral: 0,
          },
        })),
      );
    } else {
      setAssignedSubjects([]);
    }
  };

  // ✅ শিক্ষাবর্ষ পরিবর্তনের ফাংশন
  const handleYearChange = (newYear: string) => {
    setClassInfo({ ...classInfo, academicYear: newYear });

    const existingConfig = classConfigs.find(
      (c) =>
        c.classId === classInfo.classId &&
        c.academicYear === newYear &&
        (c.group || "") === (classInfo.group || ""),
    );

    if (existingConfig) {
      setAssignedSubjects(
        existingConfig.subjects.map((s: any) => ({
          subjectId: s.subjectId._id,
          nameBn: s.subjectId.nameBn,
          code: s.subjectId.code,
          totalMarks: s.subjectId.totalMarks,
          markDistribution: s.markDistribution || {
            written: 0,
            mcq: 0,
            practical: 0,
            behavioral: 0,
          },
        })),
      );
    } else {
      setAssignedSubjects([]);
    }
  };

  // Add Subject
  const addSubject = (subjectId: string) => {
    if (!subjectId) return;
    if (assignedSubjects.find((s) => s.subjectId === subjectId)) {
      Swal.fire("সতর্কতা", "এই বিষয়টি ইতিমধ্যে যুক্ত করা হয়েছে", "warning");
      return;
    }

    const master = subjects.find((s: any) => s._id === subjectId);
    if (!master) return;

    setAssignedSubjects([
      ...assignedSubjects,
      {
        subjectId: master._id,
        nameBn: master.nameBn,
        code: master.code,
        totalMarks: master.totalMarks,
        markDistribution: { written: 0, mcq: 0, practical: 0, behavioral: 0 },
      },
    ]);
  };

  // Update Marks
  const updateMarks = (
    subjectId: string,
    field: keyof AssignedSubject["markDistribution"],
    value: number,
  ) => {
    setAssignedSubjects((prev) =>
      prev.map((sub) => {
        if (sub.subjectId === subjectId) {
          return {
            ...sub,
            markDistribution: { ...sub.markDistribution, [field]: value || 0 },
          };
        }
        return sub;
      }),
    );
  };

  // Submit Form
  const handleSubmit = () => {
    if (!classInfo.classId)
      return Swal.fire("সতর্কতা", "শ্রেণি নির্বাচন করুন", "warning");
    if (assignedSubjects.length === 0)
      return Swal.fire("সতর্কতা", "অন্তত একটি বিষয় যুক্ত করুন", "warning");

    // ৯ম-১০ম এর জন্য গ্রুপ বাধ্যতামূলক
    if (
      classInfo.section === "higher" &&
      ["9", "10"].includes(classInfo.classId) &&
      !classInfo.group
    ) {
      return Swal.fire(
        "সতর্কতা",
        "৯ম ও ১০ম শ্রেণির জন্য গ্রুপ নির্বাচন আবশ্যক",
        "warning",
      );
    }

    // Validate math
    for (const sub of assignedSubjects) {
      const dist = sub.markDistribution;
      const sum =
        (dist.written || 0) +
        (dist.mcq || 0) +
        (dist.practical || 0) +
        (dist.behavioral || 0);
      if (sum !== sub.totalMarks) {
        return Swal.fire(
          "ত্রুটি!",
          `${sub.nameBn} এর নম্বরের যোগফল (${sum}) এবং মোট নম্বর (${sub.totalMarks}) মিলছে না!`,
          "error",
        );
      }
    }

    const payload = {
      classId: classInfo.classId,
      className: classInfo.className,
      section: classInfo.section,
      academicYear: classInfo.academicYear,
      group: classInfo.group || undefined,
      subjects: assignedSubjects.map((sub, index) => ({
        subjectId: sub.subjectId,
        order: index + 1,
        isActive: true,
        markDistribution: sub.markDistribution,
      })),
    };

    saveMutation.mutate(payload);
  };

  return (
    <div className={styles.classSubjectPage}>
      <PageHeader
        icon={<MdClass />}
        title="ক্লাসভিত্তিক বিষয় নির্ধারণ"
        subtitle="প্রতিটি ক্লাসের জন্য কোন বিষয় পড়ানো হবে এবং তার নম্বর বিভাজন নির্ধারণ করুন"
      />

      <StatsCards totalClasses={12} configuredClasses={classConfigs.length} />

      <div className={styles.formContainer}>
        <div className={styles.setupCard}>
          <div className={styles.grid}>
            {/* Class Select */}
            <div className={styles.formGroup}>
              <label>
                শ্রেণি <span>*</span>
              </label>
              <select
                value={classInfo.classId}
                onChange={(e) => handleClassSelect(e.target.value)}
              >
                <option value="">-- শ্রেণি নির্বাচন করুন --</option>
                {[
                  "Play",
                  "Nursery",
                  "1",
                  "2",
                  "3",
                  "4",
                  "5",
                  "6",
                  "7",
                  "8",
                  "9",
                  "10",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c === "Play" || c === "Nursery" ? c : `Class ${c}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Select */}
            <div className={styles.formGroup}>
              <label>
                শিক্ষাবর্ষ <span>*</span>
              </label>
              <select
                value={classInfo.academicYear}
                onChange={(e) => handleYearChange(e.target.value)}
              >
                {["2027", "2026"].map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            {/* Group Select (Only 9-10) */}
            {classInfo.section === "higher" &&
              ["9", "10"].includes(classInfo.classId) && (
                <div className={styles.formGroup}>
                  <label>
                    গ্রুপ <span>*</span>
                  </label>
                  <select
                    value={classInfo.group}
                    onChange={(e) =>
                      handleClassSelect(classInfo.classId, e.target.value)
                    }
                  >
                    <option value="">-- গ্রুপ নির্বাচন করুন --</option>
                    <option value="Science">বিজ্ঞান (Science)</option>
                    <option value="Commerce">ব্যবসায় শিক্ষা (Commerce)</option>
                    <option value="Arts">মানবিক (Arts)</option>
                  </select>
                </div>
              )}

            {/* Add Subject Dropdown */}
            <div className={styles.formGroup}>
              <label>বিষয় যুক্ত করুন</label>
              <select
                onChange={(e) => {
                  addSubject(e.target.value);
                  e.target.value = "";
                }}
                defaultValue=""
              >
                <option value="" disabled>
                  -- একটি বিষয় নির্বাচন করুন --
                </option>
                {subjects.map((sub: any) => (
                  <option key={sub._id} value={sub._id}>
                    {sub.nameBn} ({sub.code}) - মোট {sub.totalMarks}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Subject List */}
        <div className={styles.subjectList}>
          {assignedSubjects.length === 0 ? (
            <div className={styles.emptyState}>
              <p>
                কোন বিষয় যুক্ত করা হয়নি। উপরের ড্রপডাউন থেকে বিষয় নির্বাচন করুন।
              </p>
            </div>
          ) : (
            assignedSubjects.map((sub) => {
              const dist = sub.markDistribution;
              const sum =
                (dist.written || 0) +
                (dist.mcq || 0) +
                (dist.practical || 0) +
                (dist.behavioral || 0);
              const isValid = sum === sub.totalMarks;

              return (
                <div
                  key={sub.subjectId}
                  className={`${styles.subjectCard} ${isValid ? styles.cardValid : styles.cardInvalid}`}
                >
                  <div className={styles.cardHeader}>
                    <div>
                      <h3>{sub.nameBn}</h3>
                      <span className={styles.codeBadge}>{sub.code}</span>
                      <span className={styles.totalBadge}>
                        মোট: {sub.totalMarks}
                      </span>
                    </div>
                    <button
                      className={styles.removeBtn}
                      onClick={() =>
                        setAssignedSubjects(
                          assignedSubjects.filter(
                            (s) => s.subjectId !== sub.subjectId,
                          ),
                        )
                      }
                    >
                      <FaTrash />
                    </button>
                  </div>

                  <div className={styles.marksGrid}>
                    <div className={styles.markInput}>
                      <label>লিখিত</label>
                      <input
                        type="number"
                        min="0"
                        value={dist.written || ""}
                        onChange={(e) =>
                          updateMarks(
                            sub.subjectId,
                            "written",
                            Number(e.target.value),
                          )
                        }
                      />
                    </div>
                    <div className={styles.markInput}>
                      <label>MCQ</label>
                      <input
                        type="number"
                        min="0"
                        value={dist.mcq || ""}
                        onChange={(e) =>
                          updateMarks(
                            sub.subjectId,
                            "mcq",
                            Number(e.target.value),
                          )
                        }
                      />
                    </div>
                    <div className={styles.markInput}>
                      <label>ব্যবহারিক</label>
                      <input
                        type="number"
                        min="0"
                        value={dist.practical || ""}
                        onChange={(e) =>
                          updateMarks(
                            sub.subjectId,
                            "practical",
                            Number(e.target.value),
                          )
                        }
                      />
                    </div>
                    <div className={styles.markInput}>
                      <label>আচরণগত</label>
                      <input
                        type="number"
                        min="0"
                        value={dist.behavioral || ""}
                        onChange={(e) =>
                          updateMarks(
                            sub.subjectId,
                            "behavioral",
                            Number(e.target.value),
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className={styles.cardFooter}>
                    <div
                      className={
                        isValid ? styles.validText : styles.invalidText
                      }
                    >
                      {isValid ? <FaCheckCircle /> : <FaTimesCircle />} যোগফল:{" "}
                      {sum} / {sub.totalMarks}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {assignedSubjects.length > 0 && (
          <div className={styles.actionFooter}>
            <button
              className={styles.saveBtn}
              onClick={handleSubmit}
              disabled={saveMutation.isPending}
            >
              <FaSave />{" "}
              {saveMutation.isPending ? "সেভ হচ্ছে..." : "সব সেভ করুন"}
            </button>
          </div>
        )}

        {/* Existing Configurations List */}
        <ClassList
          classConfigs={classConfigs}
          selectedClass={classInfo.classId}
          selectedGroup={classInfo.group}
          selectedYear={classInfo.academicYear}
          onClassClick={(config) =>
            handleClassSelect(config.classId, config.group || "")
          }
          onDelete={(config) => deleteMutation.mutate(config._id!)}
        />
      </div>
    </div>
  );
};

export default ClassSubjectAssignment;

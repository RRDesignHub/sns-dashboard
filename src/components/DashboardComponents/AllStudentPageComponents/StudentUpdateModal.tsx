import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  FaEdit,
  FaSave,
  FaUserGraduate,
  FaUser,
  FaCalendarAlt,
  FaPhone,
  FaIdCard,
  FaImage,
} from "react-icons/fa";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import Swal from "sweetalert2";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import type { Student } from "../../../types/StudentDataTypes";

import formStyles from "../../../styles/DashboardPages/AddStudentFrom.module.scss";
import imageUpload from "../../../Utility/Utils";

// ================= CONSTANTS =================
const PRIMARY_CLASSES = ["Play", "Nursery", "1", "2", "3", "4", "5"];
const HIGHER_CLASSES = ["6", "7", "8", "9", "10"];
const CLASS_LABELS: Record<string, string> = {
  Play: "প্লে",
  Nursery: "নার্সারি",
  "1": "প্রথম শ্রেণি",
  "2": "দ্বিতীয় শ্রেণি",
  "3": "তৃতীয় শ্রেণি",
  "4": "চতুর্থ শ্রেণি",
  "5": "পঞ্চম শ্রেণি",
  "6": "ষষ্ঠ শ্রেণি",
  "7": "সপ্তম শ্রেণি",
  "8": "অষ্টম শ্রেণি",
  "9": "নবম শ্রেণি",
  "10": "দশম শ্রেণি",
};
const GROUPS = [
  { value: "Science", label: "বিজ্ঞান" },
  { value: "Commerce", label: "বাণিজ্য" },
  { value: "Humanities", label: "মানবিক" },
];
const SECTIONS = ["A", "B", "C", "D", "E"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const RELIGIONS = [
  { value: "Islam", label: "ইসলাম" },
  { value: "Hindu", label: "হিন্দু" },
  { value: "Christian", label: "খ্রিস্টান" },
  { value: "Buddhist", label: "বৌদ্ধ" },
  { value: "Other", label: "অন্যান্য" },
];
const YEARS = Array.from({ length: 6 }, (_, i) =>
  (new Date().getFullYear() + 1 - i).toString(),
);

interface StudentUpdateModalProps {
  student: Student;
  onClose: () => void;
}

const StudentUpdateModal: React.FC<StudentUpdateModalProps> = ({
  student,
  onClose,
}) => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  // ✅ ছবি আপলোড স্টেট
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [largeFile, setLargeFile] = useState<string | null>(null);

  // ✅ ডেট ফরম্যাট ফিক্স (YYYY-MM-DD)
  const formattedDate = student.dateOfBirth
    ? new Date(student.dateOfBirth).toISOString().split("T")[0]
    : "";

  const [includeFee, setIncludeFee] = useState(false);

  // ✅ useForm সেটআপ
  const { register, handleSubmit, watch, setValue } = useForm<
    Student & { admissionFee: number }
  >({
    defaultValues: {
      ...student,
      dateOfBirth: formattedDate,
      section:
        student.section ||
        (PRIMARY_CLASSES.includes(student.className) ? "primary" : "higher"),
      admissionFee: 800,
    },
  });

  // ওয়াচ ভ্যারিয়েবলস
  const watchSection = watch("section");
  const watchClassName = watch("className");
  const watchGender = watch("gender");

  // গ্রুপ শো করবে কি না (শুধু হায়ার এবং ক্লাস ৯-১০)
  const showGroup =
    watchSection === "higher" && ["9", "10"].includes(watchClassName);

  // ✅ সেকশন চেঞ্জ হলে ক্লাস অটোমেটিক্যালি রিসেট হবে
  useEffect(() => {
    if (
      watchSection === "primary" &&
      !PRIMARY_CLASSES.includes(watchClassName)
    ) {
      setValue("className", "Play");
    } else if (
      watchSection === "higher" &&
      !HIGHER_CLASSES.includes(watchClassName)
    ) {
      setValue("className", "6");
    }
  }, [watchSection, watchClassName, setValue]);

  // ✅ ছবি সাইজ ভ্যালিডেশন
  useEffect(() => {
    if (imageFile && imageFile.size >= 40000) {
      setLargeFile("ছবি অবশ্যই ৪০ কিলোবাইট এর সমান বা ছোট হতে হবে!");
    } else {
      setLargeFile(null);
    }
  }, [imageFile]);

  // ✅ ছবি প্রিভিউ
  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setImagePreview("");
    }
  }, [imageFile]);

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const { data: response } = await axiosSecure.put(
        `/api/students/update/${student.studentID}`,
        data,
      );
      return response;
    },
    onSuccess: (data) => {
      if (data.message && !data.success) {
        Swal.fire("সতর্কতা!", data.message, "warning");
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["students"] });
      Swal.fire("সফল!", "শিক্ষার্থীর তথ্য আপডেট করা হয়েছে", "success");
      onClose();
    },
    onError: (error: any) => {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "আপডেট ব্যর্থ হয়েছে",
        "error",
      );
    },
  });

  const onSubmit = async (data: any) => {
    if (imageFile && imageFile.size >= 40000) return;

    try {
      // ✅ নতুন ছবি থাকলে আপলোড হবে, না থাকলে পুরনো ছবি থাকবে
      let photoURL = student.image;
      if (imageFile) {
        photoURL = await imageUpload(imageFile);
      }

      const payload = {
        ...data,
        mobileNo: Number(data.mobileNo),
        image: photoURL,
      };

      if (includeFee) {
        payload.admissionFee = Number(data.admissionFee);
      } else {
        delete payload.admissionFee;
      }

      updateMutation.mutate(payload);
    } catch (error) {
      Swal.fire("ত্রুটি!", "ছবি আপলোডে সমস্যা হয়েছে", "error");
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <FaEdit /> তথ্য আপডেট করুন
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.modalForm}>
          <div className={styles.modalBodyScrollable}>
            <div className={formStyles.formGrid}>
              {/* ============ ১. একাডেমিক তথ্য ============ */}
              <div
                className={`${formStyles.fieldFull} ${formStyles.paneHeader}`}
                style={{
                  marginTop: 0,
                  paddingBottom: "10px",
                  borderBottom: "1px solid #ccc",
                }}
              >
                <div className={formStyles.paneHeaderIcon}>
                  <FaUserGraduate />
                </div>
                <div>
                  <h2>একাডেমিক তথ্য</h2>
                </div>
              </div>

              {/* Section */}
              <div className={formStyles.fieldGroup}>
                <label>
                  শিক্ষার স্তর <span className={formStyles.required}>*</span>
                </label>
                <div className={formStyles.sectionToggle}>
                  <label
                    className={`${formStyles.sectionOption} ${watchSection === "primary" ? formStyles.sectionSelected : ""}`}
                  >
                    <input
                      type="radio"
                      value="primary"
                      {...register("section")}
                    />
                    <span>প্রাথমিক</span>
                  </label>
                  <label
                    className={`${formStyles.sectionOption} ${watchSection === "higher" ? formStyles.sectionSelected : ""}`}
                  >
                    <input
                      type="radio"
                      value="higher"
                      {...register("section")}
                    />
                    <span>উচ্চ</span>
                  </label>
                </div>
              </div>

              {/* Class */}
              <div className={formStyles.fieldGroup}>
                <label>
                  শ্রেণি <span className={formStyles.required}>*</span>
                </label>
                <select
                  {...register("className")}
                  className={formStyles.select}
                >
                  {(watchSection === "primary"
                    ? PRIMARY_CLASSES
                    : HIGHER_CLASSES
                  ).map((cls) => (
                    <option key={cls} value={cls}>
                      {CLASS_LABELS[cls] || cls}
                    </option>
                  ))}
                </select>
              </div>

              {/* Roll */}
              <div className={formStyles.fieldGroup}>
                <label>
                  রোল নম্বর <span className={formStyles.required}>*</span>
                </label>
                <input
                  type="number"
                  {...register("classRoll")}
                  className={formStyles.input}
                />
              </div>

              {/* Group (Conditional) */}
              {showGroup && (
                <div className={formStyles.fieldGroup}>
                  <label>বিভাগ</label>
                  <select
                    {...register("groupName")}
                    className={formStyles.select}
                  >
                    <option value="">-- বিভাগ নির্বাচন করুন --</option>
                    {GROUPS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Section Name (Shaka) */}
              <div className={formStyles.fieldGroup}>
                <label>শাখা</label>
                <select
                  {...register("sectionName")}
                  className={formStyles.select}
                >
                  <option value="">-- শাখা নির্বাচন করুন --</option>
                  {SECTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Session */}
              <div className={formStyles.fieldGroup}>
                <label>
                  শিক্ষাবর্ষ <span className={formStyles.required}>*</span>
                </label>
                <select {...register("session")} className={formStyles.select}>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {/* ============ ২. ব্যক্তিগত তথ্য ============ */}
              <div
                className={`${formStyles.fieldFull} ${formStyles.paneHeader}`}
                style={{
                  marginTop: "20px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid #ccc",
                }}
              >
                <div className={formStyles.paneHeaderIcon}>
                  <FaUser />
                </div>
                <div>
                  <h2>ব্যক্তিগত তথ্য</h2>
                </div>
              </div>

              <div className={formStyles.fieldGroup}>
                <label>
                  শিক্ষার্থীর নাম <span className={formStyles.required}>*</span>
                </label>
                <input
                  type="text"
                  {...register("studentName")}
                  className={formStyles.input}
                />
              </div>

              <div className={formStyles.fieldGroup}>
                <label>
                  পিতার নাম <span className={formStyles.required}>*</span>
                </label>
                <input
                  type="text"
                  {...register("fatherName")}
                  className={formStyles.input}
                />
              </div>

              <div className={formStyles.fieldGroup}>
                <label>
                  মাতার নাম <span className={formStyles.required}>*</span>
                </label>
                <input
                  type="text"
                  {...register("motherName")}
                  className={formStyles.input}
                />
              </div>

              <div className={formStyles.fieldGroup}>
                <label>
                  <FaCalendarAlt /> জন্ম তারিখ
                </label>
                <input
                  type="date"
                  {...register("dateOfBirth")}
                  className={formStyles.input}
                />
              </div>

              <div className={formStyles.fieldGroup}>
                <label>
                  <FaPhone /> মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  {...register("mobileNo")}
                  className={formStyles.input}
                />
              </div>

              <div className={formStyles.fieldGroup}>
                <label>জন্ম নিবন্ধন নম্বর</label>
                <input
                  type="text"
                  {...register("birthRegNo")}
                  className={formStyles.input}
                />
              </div>

              <div
                className={`${formStyles.fieldGroup} ${formStyles.fieldFull}`}
              >
                <label>ঠিকানা</label>
                <textarea
                  rows={2}
                  {...register("address")}
                  className={formStyles.textarea}
                />
              </div>

              {/* ============ ৩. অন্যান্য তথ্য ============ */}
              <div
                className={`${formStyles.fieldFull} ${formStyles.paneHeader}`}
                style={{
                  marginTop: "20px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid #ccc",
                }}
              >
                <div className={formStyles.paneHeaderIcon}>
                  <FaIdCard />
                </div>
                <div>
                  <h2>অন্যান্য তথ্য</h2>
                </div>
              </div>

              <div className={formStyles.fieldGroup}>
                <label>
                  লিঙ্গ <span className={formStyles.required}>*</span>
                </label>
                <div className={formStyles.genderToggle}>
                  <label
                    className={`${formStyles.genderOption} ${watchGender === "Male" ? formStyles.genderSelected : ""}`}
                  >
                    <input type="radio" value="Male" {...register("gender")} />
                    <span>ছেলে</span>
                  </label>
                  <label
                    className={`${formStyles.genderOption} ${watchGender === "Female" ? formStyles.genderSelected : ""}`}
                  >
                    <input
                      type="radio"
                      value="Female"
                      {...register("gender")}
                    />
                    <span>মেয়ে</span>
                  </label>
                </div>
              </div>

              <div className={formStyles.fieldGroup}>
                <label>রক্তের গ্রুপ</label>
                <select
                  {...register("bloodGroup")}
                  className={formStyles.select}
                >
                  {BLOOD_GROUPS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className={formStyles.fieldGroup}>
                <label>ধর্ম</label>
                <select {...register("religion")} className={formStyles.select}>
                  {RELIGIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* ✅ ছবি আপলোড সেকশন */}
              <div
                className={`${formStyles.fieldGroup} ${formStyles.fieldFull}`}
              >
                <label>
                  <FaImage /> শিক্ষার্থীর ছবি
                </label>
                <div className={formStyles.imageUploadRow}>
                  <div className={formStyles.imagePreviewBox}>
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" />
                    ) : student.image ? (
                      <img src={student.image} alt="Current" />
                    ) : (
                      <FaUserGraduate />
                    )}
                  </div>
                  <div className={formStyles.imageInputWrapper}>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={(e) =>
                        setImageFile(e.target.files?.[0] || null)
                      }
                      className={formStyles.fileInput}
                      id="update-student-image"
                    />
                    <label
                      htmlFor="update-student-image"
                      className={formStyles.fileInputLabel}
                    >
                      নতুন ছবি আপলোড করুন
                    </label>
                    <small className={formStyles.helpText}>
                      jpg / jpeg / png — সর্বোচ্চ ৪০ কিলোবাইট
                    </small>
                    {largeFile && (
                      <small className={formStyles.errorText}>
                        {largeFile}
                      </small>
                    )}
                  </div>
                </div>
              </div>

              {/* ✅ পুন:ভর্তি ফি সেকশন */}
              <div
                className={`${formStyles.fieldGroup} ${formStyles.fieldFull}`}
                style={{
                  background: "#f8fafc",
                  padding: "15px",
                  borderRadius: "8px",
                  border: "1px dashed #cbd5e1",
                  marginTop: "10px",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    color: "#166534",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={includeFee}
                    onChange={(e) => setIncludeFee(e.target.checked)}
                    style={{
                      width: "20px",
                      height: "20px",
                      accentColor: "#166534",
                    }}
                  />
                  নতুন ক্লাসে প্রমোশন / পুন:ভর্তি ফি যোগ করুন
                </label>

                {includeFee && (
                  <div style={{ marginTop: "12px" }}>
                    <label
                      style={{
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: "#555",
                      }}
                    >
                      পুন:ভর্তি ফি (Re-admission Fee)
                    </label>
                    <input
                      type="number"
                      {...register("admissionFee")}
                      className={formStyles.input}
                      placeholder="যেমন: 800"
                      style={{ marginTop: "5px" }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
            >
              বাতিল
            </button>
            <button
              type="submit"
              className={styles.saveBtn}
              disabled={updateMutation.isPending}
            >
              <FaSave />{" "}
              {updateMutation.isPending ? "সেভ হচ্ছে..." : "সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentUpdateModal;

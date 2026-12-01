import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaBook,
  FaSearch,
  FaInfoCircle,
} from "react-icons/fa";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import styles from "../../../styles/DashboardPages/ManageSub.module.scss";
import Swal from "sweetalert2";
import type { Subject } from "../../../types/subjectTypes";
import Loading from "../../../components/shared/Loading";

const ManageSubjects: React.FC = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // ✅ Simplified Form State
  const initialFormState: Subject = {
    name: "",
    nameBn: "",
    code: "",
    totalMarks: 100,
    status: "active",
  };

  const [formData, setFormData] = useState<Subject>(initialFormState);

  // Fetch all subjects
  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/api/subjects/all-subjects");
      return data.data || [];
    },
  });

  // Create subject mutation
  const createMutation = useMutation({
    mutationFn: async (newSubject: Subject) => {
      const { data } = await axiosSecure.post(
        "/api/subjects/create",
        newSubject,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      closeModal();
      Swal.fire("সফল!", "বিষয়টি সফলভাবে তৈরি করা হয়েছে", "success");
    },
    onError: (error: any) => {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "বিষয় তৈরি করতে ব্যর্থ হয়েছে",
        "error",
      );
    },
  });

  // Update subject mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, subject }: { id: string; subject: Subject }) => {
      const { data } = await axiosSecure.put(
        `/api/subjects/update/${id}`,
        subject,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      closeModal();
      Swal.fire("সফল!", "বিষয়টি হালনাগাদ করা হয়েছে", "success");
    },
    onError: (error: any) => {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message || "বিষয় হালনাগাদ করতে ব্যর্থ হয়েছে",
        "error",
      );
    },
  });

  // Delete subject mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosSecure.delete(`/api/subjects/delete/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      Swal.fire("সফল!", "বিষয়টি মুছে ফেলা হয়েছে", "success");
    },
    onError: (error: any) => {
      Swal.fire(
        "ত্রুটি!",
        error.response?.data?.message ||
          "বিষয়টি কোনো ক্লাসে ব্যবহৃত হচ্ছে, তাই মোছা যাচ্ছে না",
        "error",
      );
    },
  });

  const openModal = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setFormData(subject);
    } else {
      setEditingSubject(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSubject(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSubject) {
      updateMutation.mutate({ id: editingSubject._id!, subject: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (subject: Subject) => {
    Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: `${subject.nameBn} বিষয়টি স্থায়ীভাবে মুছে ফেলা হবে!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#16a34a",
      confirmButtonText: "হ্যাঁ, মুছে ফেলুন",
      cancelButtonText: "বাতিল করুন",
    }).then((result) => {
      if (result.isConfirmed && subject._id) {
        deleteMutation.mutate(subject._id);
      }
    });
  };

  const filteredSubjects = subjects.filter(
    (subject: Subject) =>
      subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subject.nameBn.includes(searchTerm) ||
      subject.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className={styles.manageSubjects}>
      {/* ========== PAGE HEADER ========== */}
      <div className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <FaBook />
          </div>
          <div>
            <h1 className={styles.pageTitle}>বিষয় মাস্টার ক্যাটালগ</h1>
            <p className={styles.pageSubtitle}>
              এখানে শুধুমাত্র বিষয়ের নাম ও মোট নম্বর যুক্ত করুন। <br />
              (বিষয়ের লিখিত, MCQ বা ব্যবহারিক নম্বর বিভাজন ক্লাস অ্যাসাইনমেন্ট
              পেজে সেট করতে হবে।)
            </p>
          </div>
        </div>
      </div>

      {isLoading && <Loading />}

      {/* ========== TOOLBAR ========== */}
      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <FaSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="বিষয়ের নাম বা কোড অনুসন্ধান..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <button className={styles.addButton} onClick={() => openModal()}>
          <FaPlus />
          <span>নতুন বিষয় যোগ করুন</span>
        </button>
      </div>

      {/* ========== SUBJECTS TABLE ========== */}
      <div className={styles.tableContainer}>
        <div className={styles.tableHeader}>
          <h3 className={styles.tableTitle}>বিষয় তালিকা</h3>
          <span className={styles.tableCount}>
            {filteredSubjects.length} টি বিষয়
          </span>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.subjectTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>বিষয়ের নাম (বাংলা)</th>
                <th>বিষয়ের নাম (ইংরেজি)</th>
                <th>কোড</th>
                <th>মোট মার্ক</th>
                <th>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubjects.map((subject: Subject, idx: number) => (
                <tr key={subject._id} className={styles.subjectRow}>
                  <td className={styles.slNo}>{idx + 1}</td>
                  <td className={styles.nameBn}>{subject.nameBn}</td>
                  <td className={styles.nameEn}>{subject.name}</td>
                  <td className={styles.code}>{subject.code}</td>
                  <td className={styles.marks}>
                    <span className={styles.marksBadge}>
                      {subject.totalMarks}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionButtons}>
                      <button
                        className={styles.editBtn}
                        onClick={() => openModal(subject)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(subject)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSubjects.length === 0 && (
                <tr>
                  <td colSpan={6} className={styles.noData}>
                    <FaBook />
                    <p>কোন বিষয় পাওয়া যায়নি</p>
                    <button
                      onClick={() => openModal()}
                      className={styles.noDataBtn}
                    >
                      নতুন বিষয় যোগ করুন
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========== CREATE / EDIT MODAL ========== */}
      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>{editingSubject ? "বিষয় সম্পাদনা" : "নতুন বিষয় তৈরি"}</h3>
              <button className={styles.closeBtn} onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.modalForm}>
              {/* Info Note */}
              <div
                style={{
                  background: "#fefce8",
                  color: "#854d0e",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "15px",
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  fontSize: "13px",
                  border: "1px solid #fde047",
                }}
              >
                <FaInfoCircle size={20} />
                <span>
                  এখানে শুধু মোট নম্বর দিন (যেমন: ১০০ বা ৫০)। ক্লাসভিত্তিক নম্বর
                  বিভাজন (৭০+৩০) অ্যাসাইনমেন্ট পেজে সেট করা হবে।
                </span>
              </div>

              <div className={styles.formGroup}>
                <label>
                  বিষয়ের নাম (বাংলা) <span>*</span>
                </label>
                <input
                  type="text"
                  value={formData.nameBn}
                  onChange={(e) =>
                    setFormData({ ...formData, nameBn: e.target.value })
                  }
                  placeholder="যেমন: বাংলা ১ম পত্র"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>
                  বিষয়ের নাম (ইংরেজি) <span>*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="যেমন: Bangla 1st Paper"
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>
                    বিষয় কোড <span>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="যেমন: BAN-101"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>
                    মোট মার্ক <span>*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.totalMarks}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        totalMarks: Number(e.target.value),
                      })
                    }
                    min={1}
                    placeholder="যেমন: 100"
                    required
                  />
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closeModal}
                >
                  বাতিল করুন
                </button>
                <button type="submit" className={styles.submitBtn}>
                  <FaSave />
                  {editingSubject ? "আপডেট করুন" : "সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSubjects;

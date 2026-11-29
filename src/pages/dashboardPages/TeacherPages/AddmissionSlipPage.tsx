import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FaSearch,
  FaPrint,
  FaFilter,
  FaRedo,
  FaCalendarAlt,
} from "react-icons/fa";
import { MdClass } from "react-icons/md";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure"; // Adjust path
import styles from "../../../styles/DashboardPages/AdmissionSlip.module.scss";
import Swal from "sweetalert2";
import { format } from "date-fns";

// Types based on server response
interface AdmissionSlip {
  paymentId: string;
  amount: number;
  paidAt: string;
  paidBy: string;
  studentID: string;
  studentName: string;
  className: string;
  session: string;
  classRoll: string;
  dateOfBirth: string;
  fatherName: string;
  motherName: string;
  mobileNo: number;
  image: string;
}

const AdmissionSlips: React.FC = () => {
  const axiosSecure = useAxiosSecure();

  // Filters
  const [dateFilter, setDateFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");

  // State to trigger the fetch
  const [searchParams, setSearchParams] = useState<any>(null);

  const classes = [
    { id: "Play", name: "Play" },
    { id: "Nursery", name: "Nursery" },
    ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].map((c) => ({
      id: c,
      name: `Class ${c}`,
    })),
  ];

  // Fetch Data
  const { data: slips = [], isLoading } = useQuery({
    queryKey: ["admissionSlips", searchParams],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/api/payments/admission-slips", {
        params: searchParams,
      });
      return data.data || [];
    },
    enabled: searchParams !== null, // Only fetch when search is clicked
  });

  const handleSearch = () => {
    // Both filters are optional. If neither is selected, it fetches all.
    setSearchParams({
      date: dateFilter || undefined,
      className: classFilter || undefined,
    });
  };

  const handleClear = () => {
    setDateFilter("");
    setClassFilter("");
    setSearchParams(null);
  };

  // ✅ Print Function (A5 Layout matching the Admit Card)
  const handlePrint = (slip: AdmissionSlip) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      Swal.fire("ত্রুটি!", "পপ-আপ ব্লকার বন্ধ করুন।", "error");
      return;
    }

    // Format Dates
    const formattedDOB = slip.dateOfBirth
      ? format(new Date(slip.dateOfBirth), "dd MMM yyyy")
      : "প্রযোজ্য নয়";
    const formattedPaidAt = format(new Date(slip.paidAt), "dd MMM yyyy");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Admission Slip - ${slip.studentName}</title>
        <style>
          /* A5 Page Setup */
          @page { size: A5 portrait; margin: 10mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Nikosh', 'Siyam Rupali', Arial, sans-serif; 
            background: white; 
            position: relative; 
            color: #000;
          }

          /* Watermark */
          .watermark {
            position: fixed;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.15;
            z-index: -1;
            width: 350px;
          }

          /* Header */
          .header {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            border-bottom: 2px solid #166534;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          .header-logo { height: 70px; }
          .header-text { text-align: center; }
          .header-text h1 { font-size: 22px; font-weight: bold; color: #166534; }
          .header-text p { font-size: 12px; color: #555; margin-top: 2px; }
          
          /* Title Badge */
          .title-badge {
            background: #166534;
            color: white;
            text-align: center;
            padding: 5px 20px;
            border-radius: 20px;
            font-size: 16px;
            font-weight: bold;
            width: fit-content;
            margin: 0 auto 20px auto;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }

          /* Main Content Grid */
          .content-grid {
            display: flex;
            justify-content: space-between;
            gap: 15px;
            margin-bottom: 30px;
          }

          /* Left Column - Details */
          .details-col {
            flex: 1;
            border: 1px solid #ccc;
            border-radius: 8px;
            padding: 15px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            background: rgba(255,255,255,0.8);
          }
          .info-row { display: flex; font-size: 13px; border-bottom: 1px dashed #eee; padding-bottom: 4px; }
          .info-row:last-child { border-bottom: none; }
          .info-label { font-weight: bold; width: 120px; color: #333; }
          .info-value { flex: 1; color: #000; }

          /* Right Column - Image & ID */
          .image-col {
            width: 130px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
          }
          .image-box {
            width: 110px;
            height: 110px;
            border: 2px solid #166534;
            border-radius: 8px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f0fdf4;
          }
          .image-box img { width: 100%; height: 100%; object-fit: cover; }
          .student-id {
            font-size: 13px;
            font-weight: bold;
            text-align: center;
            border: 1px solid #ccc;
            padding: 4px 8px;
            border-radius: 4px;
            width: 100%;
            background: #f9f9f9;
          }

          /* Signatures */
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 50px;
            padding: 0 20px;
          }
          .sig-box {
            text-align: center;
            width: 150px;
          }
          .sig-line {
            border-top: 1px solid #000;
            margin-bottom: 5px;
          }
          .sig-text { font-size: 12px; font-weight: bold; }
        </style>
      </head>
      <body>
        <!-- Watermark -->
        <img src="/logob.png" class="watermark" alt="Watermark" />

        <!-- Header -->
        <div class="header">
          <img src="/logob.png" class="header-logo" alt="Logo" />
          <div class="header-text">
            <h1>Shah Neyamat (RH:) KG & High School</h1>
            <p>Karnaphuli, Chattogram || ESTD: 2004</p>
            <p style="font-weight: bold; color: #000; margin-top: 5px;">শিক্ষাবর্ষ: ${slip.session}</p>
          </div>
        </div>

        <!-- Title -->
        <div class="title-badge">ভর্তি নিশ্চয়ন স্লিপ</div>

        <!-- Content -->
        <div class="content-grid">
          <div class="details-col">
            <div class="info-row"><div class="info-label">শিক্ষার্থীর নাম:</div><div class="info-value"><b>${slip.studentName}</b></div></div>
            <div class="info-row"><div class="info-label">পিতার নাম:</div><div class="info-value">${slip.fatherName}</div></div>
            <div class="info-row"><div class="info-label">মাতার নাম:</div><div class="info-value">${slip.motherName}</div></div>
            <div class="info-row"><div class="info-label">শ্রেণি:</div><div class="info-value">${slip.className}</div></div>
            <div class="info-row"><div class="info-label">রোল:</div><div class="info-value">${slip.classRoll}</div></div>
            <div class="info-row"><div class="info-label">জন্ম তারিখ:</div><div class="info-value">${formattedDOB}</div></div>
            <div class="info-row"><div class="info-label">মোবাইল নম্বর:</div><div class="info-value">${slip.mobileNo}</div></div>
            <div class="info-row" style="margin-top: 10px; border-top: 2px solid #166534; padding-top: 8px;">
              <div class="info-label" style="color: #166534;">ভর্তি ফি:</div>
              <div class="info-value"><b>${slip.amount} টাকা</b> (${formattedPaidAt})</div>
            </div>
          </div>

          <div class="image-col">
            <div class="image-box">
              <img src="${slip.image || "https://i.ibb.co.com/V0jk4tCT/images.png"}" alt="Student" />
            </div>
            <div class="student-id">Student ID: ${slip.studentID}</div>
          </div>
        </div>

        <!-- Signatures -->
        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">অভিভাবকের স্বাক্ষর</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-text">প্রধান শিক্ষকের স্বাক্ষর</div>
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
    <div className={styles.pageWrapper}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>ভর্তি নিশ্চয়ন স্লিপ</h1>
        <p className={styles.heroSubtitle}>
          শিক্ষার্থীর ভর্তি ফি পেমেন্ট রেকর্ড এবং স্লিপ প্রিন্ট করুন
        </p>
        <div className={styles.heroDecor}></div>
      </div>

      {/* Filter Section */}
      <div className={styles.filterCard}>
        <h3 className={styles.filterTitle}>
          <FaFilter /> ফিল্টার ও সার্চ
        </h3>
        <div className={styles.filterGrid}>
          {/* Date Filter */}
          <div className={styles.filterGroup}>
            <label>
              <FaCalendarAlt /> তারিখ (ঐচ্ছিক)
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className={styles.input}
            />
          </div>

          {/* Class Filter */}
          <div className={styles.filterGroup}>
            <label>
              <MdClass /> শ্রেণি (ঐচ্ছিক)
            </label>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className={styles.select}
            >
              <option value="">-- সব শ্রেণি --</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.filterActions}>
          <button className={styles.searchBtn} onClick={handleSearch}>
            <FaSearch /> খুঁজুন
          </button>
          <button className={styles.clearBtn} onClick={handleClear}>
            <FaRedo /> রিসেট
          </button>
        </div>
      </div>

      {/* Results Section */}
      {searchParams !== null && (
        <div className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <h3>
              মোট ভর্তি স্লিপ:{" "}
              <span className={styles.count}>{slips.length} টি</span>
            </h3>
          </div>

          {isLoading ? (
            <div className={styles.loading}>লোড হচ্ছে...</div>
          ) : slips.length === 0 ? (
            <div className={styles.emptyState}>
              <p>কোনো ভর্তি রেকর্ড পাওয়া যায়নি</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ছবি</th>
                    <th>নাম ও আইডি</th>
                    <th>শ্রেণি</th>
                    <th>মোবাইল</th>
                    <th>পেমেন্ট তারিখ</th>
                    <th>ভর্তি ফি</th>
                    <th>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {slips.map((slip: AdmissionSlip) => (
                    <tr key={slip.paymentId}>
                      <td>
                        <img
                          src={
                            slip.image ||
                            "https://i.ibb.co.com/V0jk4tCT/images.png"
                          }
                          alt=""
                          className={styles.avatar}
                        />
                      </td>
                      <td className={styles.nameCell}>
                        {slip.studentName}
                        <br />
                        <small>{slip.studentID}</small>
                      </td>
                      <td>{slip.className}</td>
                      <td>{slip.mobileNo}</td>
                      <td>{format(new Date(slip.paidAt), "dd MMM yyyy")}</td>
                      <td className={styles.amount}>{slip.amount} ৳</td>
                      <td>
                        <button
                          className={styles.printBtn}
                          onClick={() => handlePrint(slip)}
                          title="স্লিপ প্রিন্ট করুন"
                        >
                          <FaPrint /> প্রিন্ট
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdmissionSlips;

import Swal from "sweetalert2";
import type { Student } from "../../../types/StudentDataTypes";
import {
  formatStudentDOB,
  openPrintDocument,
  sortStudentsByRoll,
} from "./studentPrint.utils";

interface PrintStudentListParams {
  students: Student[];
  className: string;
  session: string;
}

export const printStudentList = ({
  students,
  className,
  session,
}: PrintStudentListParams): void => {
  if (students.length === 0) {
    Swal.fire("সতর্কতা!", "প্রিন্ট করার জন্য কোনো ডাটা নেই।", "warning");
    return;
  }

  const sortedStudents = sortStudentsByRoll(students);

  const tableRows = sortedStudents
    .map((stu) => {
      const formattedDOB = formatStudentDOB(stu.dateOfBirth);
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

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>শিক্ষার্থী তালিকা - ${className} (${session})</title>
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

        .watermark {
          position: fixed;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.1;
          z-index: -1;
          width: 500px;
        }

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

        .info-text {
          text-align: center;
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #333;
        }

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
          background-color: #f0fdf4;
          color: #166534;
          font-weight: bold;
        }

        .signatures {
          display: flex;
          justify-content: space-between;
          margin-top: 60px;
          padding: 0 50px;
        }
        .sig-box { text-align: center; width: 200px; }
        .sig-line { border-top: 1px solid #000; margin-bottom: 8px; }
        .sig-text { font-size: 14px; font-weight: bold; }
      </style>
    </head>
    <body>
      <img src="/logob.png" class="watermark" alt="Watermark" />

      <div class="header">
        <img src="/logob.png" class="header-logo" alt="Logo" />
        <div class="header-text">
          <h1>শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</h1>
          <p>১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম || স্থাপিত: ২০০৪</p>
        </div>
      </div>

      <div class="info-text">
        শিক্ষার্থী তালিকা | শ্রেণি: ${className} | শিক্ষাবর্ষ: ${session} | মোট শিক্ষার্থী: ${students.length} জন
      </div>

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

  openPrintDocument(html);
};

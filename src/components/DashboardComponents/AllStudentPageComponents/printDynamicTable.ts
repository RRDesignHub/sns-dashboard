import Swal from "sweetalert2";
import type { Student } from "../../../types/StudentDataTypes";
import { openPrintDocument, sortStudentsByRoll } from "./studentPrint.utils";

export interface CustomColumn {
  id: string;
  title: string;
}

export type PageOrientation = "portrait" | "landscape";

interface PrintDynamicTableParams {
  students: Student[];
  className: string;
  session: string;
  sheetTitle?: string;
  columns: CustomColumn[];
  orientation: PageOrientation;
}

export const printDynamicTable = ({
  students,
  className,
  session,
  sheetTitle = "শিক্ষার্থী শিট",
  columns,
  orientation,
}: PrintDynamicTableParams): void => {
  if (students.length === 0) {
    Swal.fire("সতর্কতা!", "প্রিন্ট করার জন্য কোনো ডাটা নেই।", "warning");
    return;
  }

  const sortedStudents = sortStudentsByRoll(students);
  const isPortrait = orientation === "portrait";

  const dynamicHeaders = columns.map((col) => `<th>${col.title}</th>`).join("");

  const rowsHtml = sortedStudents
    .map((stu) => {
      const emptyCells = columns.map(() => `<td></td>`).join("");
      return `
        <tr>
          <td class="roll-col">${stu.classRoll}</td>
          <td class="name-col">${stu.studentName}</td>
          ${emptyCells}
        </tr>
      `;
    })
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${sheetTitle} - শ্রেণি ${className} (${session})</title>
      <style>
        @page {
          size: A4 ${orientation};
          margin: 10mm;
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Nikosh', 'Siyam Rupali', Arial, sans-serif;
          background: #ffffff;
          color: #000000;
          padding: ${isPortrait ? "11px" : "14px"};
          position: relative;
        }

        .watermark {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: ${isPortrait ? "340px" : "460px"};
          opacity: 0.08;
          z-index: -1;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          border-bottom: 2px solid #14532d;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }

        .header-logo {
          height: ${isPortrait ? "60px" : "70px"};
        }

        .header-text {
          text-align: center;
        }

        .header-text h1 {
          font-size: ${isPortrait ? "21px" : "25px"};
          font-weight: bold;
          color: #14532d;
        }

        .header-text p {
          font-size: 12px;
          color: #333333;
          margin-top: 2px;
        }

        .meta-bar {
          text-align: center;
          font-size: 12px;
          font-weight: semi-bold;
          margin-bottom: 10px;
          color: #000000e7;
        }
          .meta-bar h3{
          font-size: 15px;
          font-weight: bold;
          }

        table {
          width: 100%;
          border-collapse: collapse;
          background: rgba(255, 255, 255, 0.94);
        }

        th, td {
          border: 1px solid #14532d;
          padding: ${isPortrait ? "7px 6px" : "8px 8px"};
          font-size: ${isPortrait ? "12.5px" : "13.5px"};
          height: 30px;
        }

        th {
          background-color: #fefce8;
          color: #14532d;
          font-weight: bold;
          text-align: center;
        }

        .roll-col {
          width: ${isPortrait ? "10%" : "8%"};
          text-align: center;
          font-weight: bold;
        }

        .name-col {
          width: ${isPortrait ? "36%" : "28%"};
          text-align: left;
          font-weight: bold;
        }

        .signatures {
          display: flex;
          justify-content: space-between;
          margin-top: 45px;
          padding: 0 40px;
        }

        .sig-box {
          width: 180px;
          text-align: center;
        }

        .sig-line {
          border-top: 1px solid #000000;
          margin-bottom: 6px;
        }

        .sig-text {
          font-size: 12.5px;
          font-weight: bold;
        }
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

      <div class="meta-bar">
        শ্রেণি: ${className} | শিক্ষাবর্ষ: ${session} | মোট শিক্ষার্থী: ${students.length} জন
        <h3>${sheetTitle}</h3>
      </div>

      <table>
        <thead>
          <tr>
            <th>রোল</th>
            <th>শিক্ষার্থীর নাম</th>
            ${dynamicHeaders}
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="signatures">
        <div class="sig-box">
          <div class="sig-line"></div>
          <div class="sig-text">শিক্ষক স্বাক্ষর</div>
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

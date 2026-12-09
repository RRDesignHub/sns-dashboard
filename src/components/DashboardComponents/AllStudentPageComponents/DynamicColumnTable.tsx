import React, { useState } from "react";
import { FaPlus, FaTrash, FaPrint, FaColumns } from "react-icons/fa";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";
import type { Student } from "../../../types/StudentDataTypes";
import {
  printDynamicTable,
  type CustomColumn,
  type PageOrientation,
} from "./printDynamicTable";

interface DynamicColumnTableProps {
  students: Student[];
  className: string;
  session: string;
  onHideTable?: () => void;
}

const DynamicColumnTable: React.FC<DynamicColumnTableProps> = ({
  students,
  className,
  session,
}) => {
  const [sheetTitle, setSheetTitle] = useState("নম্বর / উপস্থিতি শিট");
  const [columnTitle, setColumnTitle] = useState("");
  const [columns, setColumns] = useState<CustomColumn[]>([]);
  const [orientation, setOrientation] = useState<PageOrientation>("portrait");

  const handleAddColumn = () => {
    const trimmed = columnTitle.trim();
    if (!trimmed) return;

    setColumns((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
      },
    ]);
    setColumnTitle("");
  };

  const handleDeleteColumn = (id: string) => {
    setColumns((prev) => prev.filter((col) => col.id !== id));
  };

  const handlePrint = () => {
    printDynamicTable({
      students,
      className,
      session,
      sheetTitle: sheetTitle.trim() || "শিক্ষার্থী শিট",
      columns,
      orientation,
    });
  };

  return (
    <div className={styles.dynamicSection}>
      <div className={styles.dynamicHeader}>
        <h3>
          <FaColumns /> ডাইনামিক কলাম টেবিল (রোল ও নাম ফিক্সড)
        </h3>

        <div className={styles.headerActionsGroup}>
          <div className={styles.orientationToggle}>
            <button
              type="button"
              className={`${styles.orientBtn} ${
                orientation === "portrait" ? styles.orientActive : ""
              }`}
              onClick={() => setOrientation("portrait")}
            >
              A4 Portrait
            </button>
            <button
              type="button"
              className={`${styles.orientBtn} ${
                orientation === "landscape" ? styles.orientActive : ""
              }`}
              onClick={() => setOrientation("landscape")}
            >
              A4 Landscape
            </button>
          </div>

          <button
            type="button"
            className={styles.printBtnTop}
            onClick={handlePrint}
          >
            <FaPrint /> প্রিন্ট (
            {orientation === "portrait" ? "Portrait" : "Landscape"})
          </button>
        </div>
      </div>

      <div className={styles.dynamicBody}>
        <div className={styles.columnBuilderBox}>
          <div className={styles.columnBuilderTop}>
            <div
              className={styles.filterGroup}
              style={{ flex: 1, minWidth: 200 }}
            >
              <label>শিটের শিরোনাম</label>
              <input
                type="text"
                value={sheetTitle}
                onChange={(e) => setSheetTitle(e.target.value)}
                placeholder="যেমন: বহুনির্বাচনি ও লিখিত নম্বরপত্র"
                className={styles.filterInput}
              />
            </div>

            <div className={styles.addColForm}>
              <div className={styles.filterGroup} style={{ flex: 1 }}>
                <label>নতুন কলামের নাম</label>
                <input
                  type="text"
                  value={columnTitle}
                  onChange={(e) => setColumnTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddColumn();
                    }
                  }}
                  placeholder="যেমন: বহুনির্বাচনি, লিখিত, ব্যবহারিক..."
                  className={styles.filterInput}
                />
              </div>

              <button
                type="button"
                className={styles.addColBtn}
                style={{ alignSelf: "flex-end" }}
                onClick={handleAddColumn}
              >
                <FaPlus /> কলাম যোগ করুন
              </button>
            </div>
          </div>
        </div>

        <div className={styles.dynamicTableWrapper}>
          <table className={styles.dynamicTable}>
            <thead>
              <tr>
                <th className={styles.fixedColRoll}>রোল</th>
                <th className={styles.fixedColName}>শিক্ষার্থীর নাম</th>
                {columns.map((col) => (
                  <th key={col.id} className={styles.dynamicTh}>
                    <div className={styles.thEditGroup}>
                      <span>{col.title}</span>
                      <button
                        type="button"
                        className={styles.removeColBtn}
                        onClick={() => handleDeleteColumn(col.id)}
                        title="কলাম মুছুন"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((stu) => (
                <tr key={stu._id}>
                  <td className={styles.fixedColRoll}>{stu.classRoll}</td>
                  <td className={styles.fixedColName}>{stu.studentName}</td>
                  {columns.map((col) => (
                    <td key={col.id} className={styles.emptyBoxCell} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DynamicColumnTable;

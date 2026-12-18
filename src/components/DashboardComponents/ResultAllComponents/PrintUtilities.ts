// ==========================================
// ১. বাংলায় পজিশন বের করার হেল্পার ফাংশন
// ==========================================
export const getBanglaPosition = (pos: number, isPassed: boolean) => {
  if (!isPassed || pos === 0) return "ফেল";
  if (pos === 1) return "১ম";
  if (pos === 2) return "২য়";
  if (pos === 3) return "৩য়";
  if (pos === 4) return "৪র্থ";
  if (pos === 5) return "৫ম";
  if (pos === 6) return "৬ষ্ঠ";
  if (pos === 7) return "৭ম";
  if (pos === 8) return "৮ম";
  if (pos === 9) return "৯ম";
  if (pos === 10) return "১০ম";
  return `${pos}তম`;
};

// ==========================================
// ২. একক শিক্ষার্থীর সামগ্রিক (Aggregate) ফলাফল প্রিন্ট
// ==========================================
export const generateSingleAggregateHTML = (agg: any, academicYear: string) => {
  const isPrimary = ["Play", "Nursery", "1", "2", "3", "4", "5"].includes(
    agg.studentSnapshot.className,
  );

  // --- বিহেভিওরাল টেবিল HTML (শুধুমাত্র প্রাইমারির জন্য) ---
  let behavioralTableHtml = "";
  if (isPrimary && agg.behavioralTableData) {
    const behavioralRows = agg.behavioralTableData
      .map(
        (b: any) => `
      <tr>
        <td>${b.semesterName}</td>
        <td>${b.attendance}</td>
        <td>${b.meetings}</td>
        <td>${b.fees}</td>
        <td>${b.discipline}</td>
        <td style="font-weight: bold;">${b.total}</td>
      </tr>
    `,
      )
      .join("");

    behavioralTableHtml = `
      <div class="section-title">আচরণগত মূল্যায়ন (৪ সেমিস্টার)</div>
      <table class="data-table">
        <thead>
          <tr>
            <th>সেমিস্টার</th>
            <th>উপস্থিতি (5)</th>
            <th>অভিভাবক সভা (5)</th>
            <th>ফি প্রদান (5)</th>
            <th>শৃঙ্খলা (5)</th>
            <th>মোট (20)</th>
          </tr>
        </thead>
        <tbody>${behavioralRows}</tbody>
      </table>
    `;
  }

  // --- সাবজেক্ট টেবিল HTML ---
  const subjectRows = agg.subjectResults
    .map((sub: any) => {
      const sem1 = sub.semesterMarks[0] !== null ? sub.semesterMarks[0] : "-";
      const sem2 = sub.semesterMarks[1] !== null ? sub.semesterMarks[1] : "-";
      const sem3 = sub.semesterMarks[2] !== null ? sub.semesterMarks[2] : "-";
      const sem4 = sub.semesterMarks[3] !== null ? sub.semesterMarks[3] : "-";

      return `
      <tr>
        <td style="text-align: left;">${sub.nameBn} (${sub.totalMarks})</td>
        <td>${sem1}</td>
        <td>${sem2}</td>
        <td>${sem3}</td>
        <td>${sem4}</td>
        <td style="font-weight: bold;">${sub.averageMarks}</td>
        <td style="font-weight: bold;">${sub.grade}</td>
        <td>${sub.gpa}</td>
      </tr>
    `;
    })
    .join("");

  const positionStr = getBanglaPosition(agg.position, agg.summary.isPassed);

  // --- সম্পূর্ণ HTML লেআউট ---
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Final Result - ${agg.studentSnapshot.studentName}</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Nikosh', 'Siyam Rupali', Arial, sans-serif; 
          background: white; color: #000; position: relative; font-size: 12px;
        }
        .watermark {
          position: fixed; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.1; z-index: -1; width: 400px;
        }
        .header {
          display: flex; align-items: center; justify-content: center;
          gap: 15px; border-bottom: 2px solid #166534;
          padding-bottom: 10px; margin-bottom: 15px;
        }
        .header-logo { height: 65px; }
        .header-text { text-align: center; }
        .header-text h1 { font-size: 28px; font-weight: bold; color: #166534; }
        .header-text p { font-size: 16px; color: #555; margin-top: 2px; }
        
        .info-grid {
          display: flex; justify-content: space-between;
          background: #f0fdf4; padding: 10px 15px;
          border: 1px solid #166534; border-radius: 6px;
          margin-bottom: 15px; font-size: 13px;
        }
        .info-item { display: flex; flex-direction: column; gap: 2px; }
        .info-label { font-weight: bold; color: #166534; font-size: 11px; }
        .info-value { font-weight: bold; font-size: 14px; }

        .section-title {
          font-size: 14px; font-weight: bold; color: #166534;
          margin: 15px 0 8px 0; border-left: 4px solid #166534; padding-left: 8px;
        }
        .data-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .data-table th, .data-table td {
          border: 1px solid #000; padding: 6px 4px; text-align: center; font-size: 12px;
        }
        .data-table th { background-color: #e0e0e0; font-weight: bold; }

        .summary-box {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
          background: #f9f9f9; border: 2px solid #166534; border-radius: 6px;
          padding: 12px; margin-top: 15px; text-align: center;
        }
        .summary-item { display: flex; flex-direction: column; gap: 4px; }
        .summary-label { font-size: 11px; color: #555; font-weight: bold; }
        .summary-value { font-size: 16px; font-weight: bold; color: #166534; }

        .signatures {
          position: absolute; bottom: -130px; left: 0; right: 0;
          display: flex; justify-content: space-between; padding: 0 40px; 
        }
        .sig-box { text-align: center; width: 150px; }
        .sig-line { border-top: 1px solid #000; margin-bottom: 5px; }
        .sig-text { font-size: 12px; font-weight: bold; }
      </style>
    </head>
    <body>
      <img src="/logob.png" class="watermark" alt="Watermark" />

      <div class="header">
        <img src="/logob.png" class="header-logo" alt="Logo" />
        <div class="header-text">
          <h1>শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</h1>
          <p>১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম || স্থাপিত: ২০০৪</p>
          <p style="font-weight: bold; color: #000; margin-top: 4px;">চূড়ান্ত মূল্যায়ন ফলাফল : ${academicYear}</p>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-item"><span class="info-label">শিক্ষার্থীর নাম</span><span class="info-value">${agg.studentSnapshot.studentName}</span></div>
        <div class="info-item"><span class="info-label">শ্রেণি</span><span class="info-value">${agg.studentSnapshot.className}</span></div>
        <div class="info-item"><span class="info-label">রোল</span><span class="info-value">${agg.studentSnapshot.classRoll}</span></div>
        <div class="info-item"><span class="info-label">শিক্ষার্থী আইডি</span><span class="info-value">${agg.studentSnapshot.studentId}</span></div>
      </div>

      ${behavioralTableHtml}

      <div class="section-title">বিষয়ভিত্তিক ফলাফল (৪ সেমিস্টারের গড়)</div>
      <table class="data-table">
        <thead>
          <tr>
            <th style="text-align: left;">বিষয়ের নাম(মোট নম্বর)</th>
            <th>১ম সেমিস্টার</th>
            <th>২য় সেমিস্টার</th>
            <th>৩য় সেমিস্টার</th>
            <th>৪র্থ সেমিস্টার</th>
            <th>গড় নম্বর</th>
            <th>গ্রেড</th>
            <th>জিপিএ</th>
          </tr>
        </thead>
        <tbody>${subjectRows}</tbody>
      </table>

      <div class="summary-box">
        <div class="summary-item"><span class="summary-label">মোট প্রাপ্ত (গড়)</span><span class="summary-value">${agg.summary.totalObtained} / ${agg.summary.totalMax}</span></div>
        <div class="summary-item"><span class="summary-label">শতকরা হার</span><span class="summary-value">${agg.summary.overallPercentage}%</span></div>
        <div class="summary-item"><span class="summary-label">গড় জিপিএ</span><span class="summary-value">${agg.summary.averageGPA}</span></div>
        <div class="summary-item"><span class="summary-label">চূড়ান্ত গ্রেড</span><span class="summary-value">${agg.summary.finalGrade}</span></div>
      </div>

      <!-- ✅ নতুন রো: স্ট্যাটাস এবং পজিশন -->
      <div style="display: flex; justify-content: center; align-items: center; gap: 60px; margin-top: 15px; padding: 12px 20px; border: 1px solid #166534; border-radius: 6px; background: #cae0d1ff;">
  <div style="font-size: 18px; font-weight: bold; color: #222;">
    ফলাফল: ${agg.summary.isPassed ? "পাস" : "ফেল"}
  </div>
  <div style="font-size: 18px; font-weight: bold; color: #222;">
    অবস্থান: ${positionStr}
  </div>
</div>

      <div class="signatures">
        <div class="sig-box"><div class="sig-line"></div><div class="sig-text">শ্রেণি শিক্ষক</div></div>
        <div class="sig-box"><div class="sig-line"></div><div class="sig-text">অভিভাবক</div></div>
        <div class="sig-box"><div class="sig-line"></div><div class="sig-text">প্রধান শিক্ষক</div></div>
      </div>
    </body>
    </html>
  `;
};

// ==========================================
// ৩. সব শিক্ষার্থীর সামগ্রিক ফলাফল প্রিন্ট (ট্যাবুলার)
// ==========================================
export const generateAllAggregateHTML = (aggregates: any[], filters: any) => {
  const tableRows = aggregates
    .map((agg, idx) => {
      const positionStr = getBanglaPosition(agg.position, agg.summary.isPassed);
      return `
      <tr>
        <td>${idx + 1}</td>
        <td style="text-align: left; font-weight: bold;">${agg.studentSnapshot.studentName}</td>
        <td>${agg.studentSnapshot.classRoll}</td>
        <td>${agg.summary.totalObtained} / ${agg.summary.totalMax}</td>
        <td>${agg.summary.overallPercentage}%</td>
        <td style="font-weight: bold;">${agg.summary.finalGrade}</td>
        <td>${agg.summary.averageGPA}</td>
        <td style="font-weight: bold; color: ${agg.summary.isPassed ? "#166534" : "#dc2626"};">${positionStr}</td>
      </tr>
    `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>সামগ্রিক ফলাফল - ${filters.className}</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: 'Nikosh', Arial, sans-serif; padding: 10px; color: #000; }
        .header { text-align: center; border-bottom: 2px solid #166534; padding-bottom: 10px; margin-bottom: 15px; }
        .header h2 { margin: 0; font-size: 26px; color: #166534; }
        .header p { margin: 5px 0 0; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #000; padding: 8px; text-align: center; font-size: 13px; }
        th { background-color: #f0fdf4; font-weight: bold; }
        .signatures { display: flex; justify-content: space-between; margin-top: 50px; padding: 0 30px; }
        .sig-box { text-align: center; width: 150px; }
        .sig-line { border-top: 1px solid #000; margin-bottom: 5px; }
        .sig-text { font-size: 12px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</h2>
          <p>১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম || স্থাপিত: ২০০৪</p>
        <p>চূড়ান্ত মূল্যায়ন ফলাফল | শ্রেণি: ${filters.className} (সকল শিক্ষার্থী) | শিক্ষাবর্ষ: ${filters.academicYear}</p>
      </div>
      <table>
        <thead>
          <tr>
            <th>ক্রমিক</th>
            <th>শিক্ষার্থীর নাম</th>
            <th>রোল</th>
            <th>মোট প্রাপ্ত (গড়)</th>
            <th>শতকরা</th>
            <th>গ্রেড</th>
            <th>জিপিএ</th>
            <th>অবস্থান</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
      <div class="signatures">
        <div class="sig-box"><div class="sig-line"></div><div class="sig-text">শ্রেণি শিক্ষক</div></div>
        <div class="sig-box"><div class="sig-line"></div><div class="sig-text">প্রধান শিক্ষক</div></div>
      </div>
    </body>
    </html>
  `;
};

// ==========================================
// ৪. একক শিক্ষার্থীর সেমিস্টার ফলাফল (A4 Mark Sheet)
// ==========================================
export const getPrintHTML = (result: any) => {
  const hasBehavioral =
    Boolean(result.behavioralData) &&
    (result.behavioralData?.attendance ||
      result.behavioralData?.meetings ||
      result.behavioralData?.fees ||
      result.behavioralData?.discipline);

  const attendanceMark = hasBehavioral
    ? Math.round(Number(result.behavioralData?.attendance?.marks ?? 0))
    : 0;
  const meetingMark = hasBehavioral
    ? Math.round(Number(result.behavioralData?.meetings?.marks ?? 0))
    : 0;
  const feeMark = hasBehavioral
    ? Math.round(Number(result.behavioralData?.fees?.marks ?? 0))
    : 0;
  const disciplineMark = hasBehavioral
    ? Math.round(Number(result.behavioralData?.discipline?.marks ?? 0))
    : 0;
  const totalBehavioral =
    hasBehavioral && result.behavioralData?.totalBehavioralMarks !== undefined
      ? Math.round(Number(result.behavioralData.totalBehavioralMarks))
      : attendanceMark + meetingMark + feeMark + disciplineMark;

  const isHigherResult =
    !hasBehavioral &&
    (result.subjectResults || []).some(
      (sub: any) =>
        Number(sub.mcqMarks ?? 0) > 0 ||
        Number(sub.practicalMarks ?? 0) > 0 ||
        sub.writtenMarks !== undefined,
    );

  const subjectRowsHTML = (result.subjectResults || [])
    .map((subject: any, idx: number) => {
      const subjectLabel = subject.nameBn || subject.name || "";
      if (isHigherResult) {
        const writtenMax = Number(
          subject.writtenMarks ??
            subject.academicMarks ??
            subject.totalMarks ??
            0,
        );
        const writtenObtained = Number(
          subject.obtainedWritten ?? subject.obtainedAcademic ?? 0,
        );
        const mcqMax = Number(subject.mcqMarks ?? 0);
        const mcqObtained = Number(subject.obtainedMcq ?? 0);
        const practicalMax = Number(subject.practicalMarks ?? 0);
        const practicalObtained = Number(subject.obtainedPractical ?? 0);
        const obtainedTotal =
          subject.obtainedTotal ??
          writtenObtained + mcqObtained + practicalObtained;

        return `
          <tr>
            <td>${idx + 1}</td>
            <td style="text-align: left; font-weight: bold;">${subjectLabel}</td>
            <td>${writtenObtained}/${writtenMax}</td>
            <td>${mcqObtained}/${mcqMax}</td>
            <td>${practicalObtained}/${practicalMax}</td>
            <td>${obtainedTotal}</td>
            <td style="font-weight: bold;">${subject.grade ?? "-"}</td>
            <td>${subject.gpa ?? "-"}</td>
          </tr>
        `;
      }

      const writtenMax =
        subject.writtenMarks !== undefined
          ? Number(subject.writtenMarks)
          : subject.academicMarks !== undefined
            ? Number(subject.academicMarks)
            : Number(subject.totalMarks ?? 0);
      const writtenObtained = Number(subject.obtainedAcademic ?? 0);

      return `
        <tr>
          <td>${idx + 1}</td>
          <td style="text-align: left; font-weight: bold;">${subjectLabel}</td>
          <td>${writtenObtained}/${writtenMax}</td>
          <td>${subject.obtainedTotal ?? 0}</td>
          <td>${subject.totalMarks ?? 0}</td>
          <td style="font-weight: bold;">${subject.grade ?? "-"}</td>
          <td>${subject.gpa ?? "-"}</td>
        </tr>
      `;
    })
    .join("");

  const subjectsHeaderHTML = isHigherResult
    ? `<tr><th>#</th><th>বিষয়</th><th>লিখিত</th><th>MCQ</th><th>ব্যবহারিক</th><th>মোট প্রাপ্ত</th><th>গ্রেড</th><th>জিপিএ</th></tr>`
    : `<tr><th>#</th><th>বিষয়</th><th>লিখিত</th><th>মোট প্রাপ্ত</th><th>মোট</th><th>গ্রেড</th><th>জিপিএ</th></tr>`;

  const subjectsFooterHTML = isHigherResult
    ? `<tr style="background: #e0e0e0; font-weight: bold;"><td colspan="5">সর্বমোট</td><td>${result.summary?.totalObtainedMarks ?? 0}</td><td>${result.summary?.finalGrade ?? ""}</td><td>${result.summary?.averageGPA ?? ""}</td></tr>`
    : `<tr style="background: #e0e0e0; font-weight: bold;"><td colspan="3">সর্বমোট</td><td>${result.summary?.totalObtainedMarks ?? 0}</td><td>${result.summary?.totalMaxMarks ?? 0}</td><td>${result.summary?.finalGrade ?? ""}</td><td>${result.summary?.averageGPA ?? ""}</td></tr>`;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${result.studentSnapshot?.studentName || ""} - ফলাফল</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Nikosh', 'Siyam Rupali', 'Bangla', 'Noto Sans Bengali', Arial, sans-serif; background: white; font-size: 14px; position: relative; }
        .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.5; z-index: 0; pointer-events: none; width: 400px; }
        .print-container { max-width: 100%; margin: 0 auto; background: transparent; position: relative; z-index: 1; padding: 15px; min-height: 100vh; display: flex; flex-direction: column; justify-content: space-between; }
        .school-header { display: flex; align-items: center; justify-content: center; border-bottom: 1px solid #000000b0; padding-bottom: 12px; margin-bottom: 20px; gap: 20px; }
        .header-logo { height: 80px; width: auto; object-fit: contain; }
        .header-text-content { text-align: center; }
        .school-name { font-size: 22px; font-weight: bold; color: #000; }
        .school-address { font-size: 12px; color: #333; margin-top: 4px; }
        .exam-info { font-size: 14px; font-weight: bold; margin-top: 8px; color: #000; }
        .section { margin-bottom: 20px; }
        .section-title { font-size: 16px; font-weight: bold; color: #000; border-left: 4px solid #000; padding-left: 10px; margin-bottom: 12px; }
        .info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; background: #f5f5f5; padding: 12px; border: 1px solid #000; }
        .info-item { display: flex; align-items: center; font-size: 13px; }
        .info-label { font-weight: bold; width: 60px; color: #000; }
        .info-value { width: 120px; color: #000; }
        .behavioral-table { width: 100%; border-collapse: collapse; border: 2px solid #000000b0; }
        .behavioral-table td { border: 1px solid #000; padding: 10px 8px; }
        .subjects-table { width: 100%; border-collapse: collapse; border: 2px solid #000000b0; font-size: 12px; }
        .subjects-table th, .subjects-table td { border: 1px solid #000; padding: 8px 6px; text-align: center; }
        .subjects-table th { background: #e0e0e0; }
        .summary-section { margin-top: 15px; padding: 12px; border: 2px solid #000; background: #f5f5f5; }
        .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; text-align: center; }
        .result-status { text-align: center; margin-top: 12px; padding-top: 10px; border-top: 1px solid #000; font-weight: bold; }
        .signature-section { display: flex; justify-content: space-between; margin-top: 30px; }
        .signature-box { text-align: center; width: 150px; }
        .signature-line { border-top: 1px solid #000; margin-top: 40px; margin-bottom: 6px; }
        .footer-note { text-align: center; margin-top: 15px; font-size: 9px; }
        @media print { body { -webkit-print-color-adjust: exact; } .watermark { opacity: 0.1; } @page { size: A4; margin: 10mm; } }
      </style>
    </head>
    <body>
      <img src="/logob.png" class="watermark" alt="watermark">
      <div class="print-container">
        <div>
          <div class="school-header">
            <img src="/logob.png" class="header-logo" alt="School Logo">
            <div class="header-text-content">
            
              <div class="school-name">শাহ্ নেয়ামত (রহ:) কেজি এন্ড হাই স্কুল</div>
              <div class="school-address">১নং বোর্ড বাজার, চরলক্ষ্যা, কর্ণফুলী, চট্টগ্রাম || স্থাপিত: ২০০৪</div>
              <div class="exam-info">${result.examSnapshot?.name || ""} পরীক্ষার ফলাফল : ${result.academicYear || ""}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">শিক্ষার্থীর তথ্য</div>
            <div class="info-grid">
              <div class="info-item"><span class="info-label">নাম:</span><span class="info-value">${result.studentSnapshot?.studentName || ""}</span></div>
              <div class="info-item"><span class="info-label">শ্রেণি:</span><span class="info-value">${result.studentSnapshot?.className || result.className || ""}</span></div>
              <div class="info-item"><span class="info-label">রোল:</span><span class="info-value">${result.studentSnapshot?.classRoll || ""}</span></div>
              <div class="info-item"><span class="info-label">আইডি:</span><span class="info-value">${result.studentSnapshot?.studentId || ""}</span></div>
            </div>
          </div>

          ${
            hasBehavioral
              ? `
          <div class="section">
            <div class="section-title">আচরণগত মূল্যায়ন (সর্বোচ্চ 20 মার্ক)</div>
            <table class="behavioral-table">
              <tr>
                <td class="behavioral-label">📅 উপস্থিতি</td>
                <td class="behavioral-detail">${result.behavioralData?.attendance?.present ?? 0}/${result.behavioralData?.attendance?.total ?? 0} দিন</td>
                <td class="behavioral-value">${attendanceMark}/5</td>
                <td class="behavioral-label">👪 অভিভাবক সভা</td>
                <td class="behavioral-detail">${result.behavioralData?.meetings?.attended ?? 0}/${result.behavioralData?.meetings?.total ?? 0} টি</td>
                <td class="behavioral-value">${meetingMark}/5</td>
              </tr>
              <tr>
                <td class="behavioral-label">💰 ফি প্রদান</td>
                <td class="behavioral-detail">${result.behavioralData?.fees?.paid ?? 0}/${result.behavioralData?.fees?.total ?? 0} মাস</td>
                <td class="behavioral-value">${feeMark}/5</td>
                <td class="behavioral-label">🎯 শৃঙ্খলা</td>
                <td class="behavioral-detail">-</td>
                <td class="behavioral-value">${disciplineMark}/5</td>
              </tr>
              <tr>
                <td colspan="4" style="text-align: right; padding-right: 15px; font-weight: bold;">মোট আচরণগত মার্ক:</td>
                <td colspan="2" style="text-align: center; font-weight: bold;">${totalBehavioral}/20</td>
              </tr>
            </table>
          </div>
          `
              : ""
          }

          <div class="section">
            <div class="section-title">বিষয়ভিত্তিক ফলাফল</div>
            <table class="subjects-table">
              <thead>${subjectsHeaderHTML}</thead>
              <tbody>${subjectRowsHTML}</tbody>
              <tfoot>${subjectsFooterHTML}</tfoot>
            </table>
          </div>

          <div class="summary-section">
            <div class="summary-grid">
              <div class="summary-item"><span class="summary-label">মোট প্রাপ্ত :</span><span class="summary-value">${result.summary?.totalObtainedMarks ?? 0}/${result.summary?.totalMaxMarks ?? 0}</span></div>
              <div class="summary-item"><span class="summary-label">শতকরা হার :</span><span class="summary-value">${result.summary?.overallPercentage ?? 0}%</span></div>
              <div class="summary-item"><span class="summary-label">চূড়ান্ত গ্রেড :</span><span class="summary-value">${result.summary?.finalGrade ?? ""}</span></div>
              <div class="summary-item"><span class="summary-label">গড় জিপিএ :</span><span class="summary-value">${result.summary?.averageGPA ?? ""}</span></div>
            </div>
            <div class="result-status">ফলাফল: ${result.summary?.isPassed ? "পাস" : "ফেল"}</div>
          </div>
        </div>

        <div>
          <div class="signature-section">
            <div class="signature-box"><div class="signature-line"></div><div class="signature-title">শ্রেণি শিক্ষক</div></div>
            <div class="signature-box"><div class="signature-line"></div><div class="signature-title">অভিভাবক</div></div>
            <div class="signature-box"><div class="signature-line"></div><div class="signature-title">প্রধান শিক্ষক</div></div>
          </div>
          <div class="footer-note">এই ফলাফল কম্পিউটার জেনারেটেড, স্বাক্ষর ব্যতীত বৈধ নয়।</div>
        </div>
      </div>
    </body>
    </html>
  `;
};

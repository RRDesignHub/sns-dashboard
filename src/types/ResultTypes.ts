// Student search result
export interface StudentSearchResult {
  _id: string;
  studentID: string;
  studentName: string;
  classRoll: string;
  className: string;
  classId: string;
  section: "primary" | "higher";
  group?: string;
  image?: string;
}

// Exam info
export interface ExamInfo {
  _id: string;
  name: string;
  nameBn: string;
  examType: "semester" | "yearly" | "test" | "pre-test" | "model-test";
  academicYear: string;
  session: string;
  startDate: string;
  endDate: string;
  totalWorkdays: number;
  totalGuardianMeetings: number;
  feeMonths: number;
}

// ✅ নতুন: Mark Distribution
export interface MarkDistribution {
  written: number;
  mcq: number;
  practical: number;
  behavioral: number;
}

// ✅ নতুন: Subject with mark distribution
export interface SubjectWithMarks {
  _id: string;
  name: string;
  nameBn: string;
  code: string;
  totalMarks: number;
  markDistribution: MarkDistribution;
}

// ✅ নতুন: Subject marks entry (written, mcq, practical)
export interface SubjectMarksEntry {
  subjectId: string;
  obtainedWritten: number;
  obtainedMcq: number;
  obtainedPractical: number;
}

// Grade result
export interface GradeResult {
  obtained: number;
  max: number;
  percentage: number;
  grade: string;
  gpa: number;
  isPassed: boolean;
}

// Subject result (for result display/print)
export interface SubjectResult {
  subjectId: string;
  name: string;
  nameBn: string;
  code: string;
  totalMarks: number;
  writtenMarks: number;
  obtainedWritten: number;
  mcqMarks: number;
  obtainedMcq: number;
  practicalMarks: number;
  obtainedPractical: number;
  behavioralMarks: number;
  obtainedBehavioral: number;
  obtainedAcademic: number;
  obtainedTotal: number;
  grade: string;
  gpa: number;
  isPassed: boolean;
}

// Behavioral data (for primary only)
export interface BehavioralData {
  attendance: { present: number; total: number; marks: number };
  meetings: { attended: number; total: number; marks: number };
  fees: { paid: number; total: number; marks: number };
  discipline: { obtained: number; total: number; marks: number };
  totalBehavioralMarks: number;
}

// Complete result data (from server)
export interface ResultData {
  _id: string;
  academicYear: string;
  studentSnapshot: {
    studentId: string;
    studentName: string;
    classRoll: string;
    className: string;
  };
  examSnapshot: {
    name: string;
    examType: string;
  };
  behavioralData?: BehavioralData;
  subjectResults: SubjectResult[];
  summary: {
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    totalObtainedMarks: number;
    totalMaxMarks: number;
    overallPercentage: number;
    averageGPA: number;
    finalGrade: string;
    isPassed: boolean;
  };
  status: string;
  createdAt: string;
}

// Print modal props
export interface ResultPrintModalProps {
  resultId: string;
  onClose: () => void;
}

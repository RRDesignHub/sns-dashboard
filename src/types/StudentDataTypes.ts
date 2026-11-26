export interface StudentFormData {
  section: "primary" | "higher";
  className: string;
  classRoll: string;
  groupName: string;
  sectionName: string;
  session: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  mobileNo: string;
  birthRegNo: string;
  dateOfBirth: string;
  address: string;
  gender: "Male" | "Female";
  bloodGroup: string;
  religion: string;
  admissionFee: number;
}

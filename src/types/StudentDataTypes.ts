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

export interface Student {
  _id: string;
  studentID: string;
  section: "primary" | "higher";
  studentName: string;
  className: string;
  classRoll: string;
  groupName?: string;
  sectionName?: string;
  dateOfBirth: string;
  mobileNo: number;
  gender: string;
  image: string;
  religion: string;
  session: string;
  fatherName: string;
  motherName: string;
  birthRegNo?: string;
  address?: string;
  bloodGroup: "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-";
}

export interface StudentFilters {
  className: string;
  session: string;
  groupName: string;
  gender: string;
  religion: string;
  searchQuery: string;
}

export interface ClassOption {
  id: string;
  name: string;
}

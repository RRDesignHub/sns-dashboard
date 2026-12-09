import React from "react";
import styles from "../../../styles/DashboardPages/AllStudents.module.scss";

interface StudentsPageHeaderProps {
  title?: string;
  subtitle?: string;
}

const StudentsPageHeader: React.FC<StudentsPageHeaderProps> = ({
  title = "শিক্ষার্থী তালিকা",
  subtitle = "ফিল্টার ব্যবহার করে শিক্ষার্থীদের তথ্য খুঁজুন এবং ব্যবস্থাপনা করুন",
}) => {
  return (
    <header className={styles.hero}>
      <h1 className={styles.heroTitle}>{title}</h1>
      <p className={styles.heroSubtitle}>{subtitle}</p>
      <div className={styles.heroDecor} />
    </header>
  );
};

export default StudentsPageHeader;

import {useState} from 'react';
import {AppShell} from './components/layout/AppShell';
import {SdmsProvider, useSdms} from './context/SdmsContext';
import {AdminAcademicSetupPage} from './features/admin/AdminAcademicSetupPage';
import {AdminActivityLogsPage} from './features/admin/AdminActivityLogsPage';
import {AdminAnnouncementsPage} from './features/admin/AdminAnnouncementsPage';
import {AdminAttendancePage} from './features/admin/AdminAttendancePage';
import {AdminDashboardPage} from './features/admin/AdminDashboardPage';
import {AdminDynamicConfigPage} from './features/admin/AdminDynamicConfigPage';
import {AdminStudentsPage} from './features/admin/AdminStudentsPage';
import {AdminSystemSettingsPage} from './features/admin/AdminSystemSettingsPage';
import {AdminVerificationQueuePage} from './features/admin/AdminVerificationQueuePage';
import {LoginPage} from './features/auth/LoginPage';
import {StudentAttendancePage} from './features/student/StudentAttendancePage';
import {StudentCertificatesPage} from './features/student/StudentCertificatesPage';
import {StudentDashboardHome} from './features/student/StudentDashboardHome';
import {StudentFeePaymentPage} from './features/student/StudentFeePaymentPage';
import {StudentMarksStatementPage} from './features/student/StudentMarksStatementPage';
import {StudentOnDutyPage} from './features/student/StudentOnDutyPage';
import {StudentProfilePage} from './features/student/StudentProfilePage';
import {StudentScholarshipPage} from './features/student/StudentScholarshipPage';
import {AdminNavKey, StudentNavKey} from './types/sdms';

function PortalRouter() {
  const {state, currentUser} = useSdms();
  const [adminPage, setAdminPage] = useState<AdminNavKey>('dashboard');
  const [studentSearchSeed, setStudentSearchSeed] = useState('');
  const [studentPage, setStudentPage] = useState<StudentNavKey>('home');

  if (!currentUser) {
    return <LoginPage />;
  }

  if (currentUser.role === 'admin') {
    const adminLabels: Record<AdminNavKey, string> = {
      dashboard: 'Dashboard',
      students: 'Students',
      verification: 'Document Verification',
      attendance: 'Attendance',
      fees: 'Fee Management',
      marks: 'Marks Statements',
      certificates: 'Certificates',
      scholarships: 'Scholarships',
      on_duty: 'On Duty',
      announcements: 'Announcements',
      academic_setup: 'Academic Setup',
      module_settings: 'Module & Field Settings',
      activity_logs: 'Activity Logs',
      system_settings: 'System Settings',
    };

    const handleAdminNav = (key: string, initialSearch?: string) => {
      if (initialSearch !== undefined) setStudentSearchSeed(initialSearch);
      else if (key !== 'students') setStudentSearchSeed('');
      setAdminPage(key as AdminNavKey);
    };

    return (
      <AppShell
        activeKey={adminPage}
        onNavigate={(k) => handleAdminNav(k)}
        breadcrumbs={['Admin Control Panel', adminLabels[adminPage]]}
        onQuickSearch={(q) => handleAdminNav('students', q)}
      >
        {adminPage === 'dashboard' && (
          <AdminDashboardPage onNavigate={(k, q) => handleAdminNav(k, q)} />
        )}
        {adminPage === 'students' && (
          <AdminStudentsPage key={studentSearchSeed} initialSearch={studentSearchSeed} />
        )}
        {adminPage === 'verification' && (
          <AdminVerificationQueuePage
            scope="all"
            title="Unified Document Verification Queue"
            subtitle="Review student educational documents, certificates, scholarships, fee receipts, mark statements, and On Duty entries."
          />
        )}
        {adminPage === 'attendance' && <AdminAttendancePage />}
        {adminPage === 'fees' && (
          <AdminVerificationQueuePage
            scope="fees"
            title="Fee Receipt Management & Verification"
            subtitle="Verify uploaded Semester, Examination, and Condonation fee receipts against college records."
          />
        )}
        {adminPage === 'marks' && (
          <AdminVerificationQueuePage
            scope="marks"
            title="Marks Statements Verification"
            subtitle="Review Semester Mark Statements, Consolidated, Provisional, and Degree Mark Sheets."
          />
        )}
        {adminPage === 'certificates' && (
          <AdminVerificationQueuePage
            scope="certificates"
            title="Student Certificates Review"
            subtitle="Verify Sports, Cultural, Technical, and Academic achievement certificates."
          />
        )}
        {adminPage === 'scholarships' && (
          <AdminVerificationQueuePage
            scope="scholarships"
            title="Scholarship Submissions Review"
            subtitle="Review supporting scholarship documents. Configure scholarship names and categories under Module & Field Settings."
          />
        )}
        {adminPage === 'on_duty' && (
          <AdminVerificationQueuePage
            scope="on_duty"
            title="On Duty Submissions Review"
            subtitle="Review student On Duty event details and certificates. Approved ODs are recorded separately from attendance."
          />
        )}
        {adminPage === 'announcements' && <AdminAnnouncementsPage />}
        {adminPage === 'academic_setup' && <AdminAcademicSetupPage />}
        {adminPage === 'module_settings' && <AdminDynamicConfigPage />}
        {adminPage === 'activity_logs' && <AdminActivityLogsPage />}
        {adminPage === 'system_settings' && <AdminSystemSettingsPage />}
      </AppShell>
    );
  }

  // Student Portal
  const activeOptionalMod = state.moduleConfigurations.find(
    (m) => m.key === studentPage && !m.isBaseline
  );

  const studentTitles: Record<string, string> = {
    home: 'Dashboard Home',
    profile: '01. Student Profile',
    certificates: '02. Student Certificates',
    attendance: '03. Attendance',
    scholarship: '04. Scholarship',
    fee_payment: '05. Fee Payment',
    marks_statement: '06. Marks Statement',
    on_duty: '07. On Duty Entry',
  };

  const currentTitle = activeOptionalMod?.name || studentTitles[studentPage] || 'Dashboard Home';

  return (
    <AppShell
      activeKey={studentPage}
      onNavigate={setStudentPage}
      breadcrumbs={['Student Portal', currentTitle]}
    >
      {studentPage === 'home' && <StudentDashboardHome onNavigate={setStudentPage} />}
      {studentPage === 'profile' && <StudentProfilePage />}
      {studentPage === 'certificates' && <StudentCertificatesPage />}
      {studentPage === 'attendance' && <StudentAttendancePage />}
      {studentPage === 'scholarship' && <StudentScholarshipPage />}
      {studentPage === 'fee_payment' && <StudentFeePaymentPage />}
      {studentPage === 'marks_statement' && <StudentMarksStatementPage />}
      {studentPage === 'on_duty' && <StudentOnDutyPage />}
      {activeOptionalMod && (
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
            {activeOptionalMod.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {activeOptionalMod.description}
          </p>
          <p className="mt-4 text-xs text-slate-500">
            This optional module was enabled by Admin in Module & Field Settings.
          </p>
        </section>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <SdmsProvider>
      <PortalRouter />
    </SdmsProvider>
  );
}

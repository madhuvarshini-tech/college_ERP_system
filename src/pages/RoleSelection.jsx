import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ChalkboardTeacher,
  ShieldCheck,
  ArrowRight,
  House,
  Info,
  EnvelopeSimple,
  Question,
} from '@phosphor-icons/react';
import campusImage from '../assets/college-campus.jpg';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';

export default function RoleSelection() {
  const navigate = useNavigate();
  const [infoModal, setInfoModal] = useState(null);

  const portals = [
    {
      key: 'student',
      title: 'STUDENT LOGIN',
      desc: 'Access your academics, timetable, attendance and leave applications',
      route: '/student-login',
      icon: GraduationCap,
    },
    {
      key: 'faculty',
      title: 'FACULTY / STAFF LOGIN',
      desc: 'Manage assigned courses, class schedules and student attendance',
      route: '/faculty-login',
      icon: ChalkboardTeacher,
    },
    {
      key: 'admin',
      title: 'ADMINISTRATOR LOGIN',
      desc: 'Manage students, faculty, academic information and institutional records',
      route: '/admin-login',
      icon: ShieldCheck,
    },
  ];

  const modalContent = {
    about: {
      title: 'About College ERP',
      body: 'CampusCore College ERP is a Smart Student & Attendance Management System structured around 17 normalized academic entities covering Students, Guardians, Documents, Departments, Programs, Sections, Faculty, Courses, Course Offerings, Academic Years, Enrollments, Timetable Slots, Class Sessions, Attendance Records, Policies, Leave Requests, and Audit Logs.',
    },
    contact: {
      title: 'Contact Administration',
      body: 'Office of Academic Affairs & ERP Support · Administrative Block, Ground Floor · Email: erp-support@campuscore.edu · Phone: +91 80 2345 6789 (Mon–Sat, 9:00 AM – 5:00 PM).',
    },
    help: {
      title: 'Portal Login Help',
      body: 'Select your role card on this page to open the dedicated Student, Faculty, or Administrator login screen. Each login screen includes demo credentials in a clearly labelled development-only box for frontend evaluation.',
    },
  };

  return (
    <div className="portal-shell portal-shell--home">
      <div className="portal-bg-wrap" aria-hidden="true">
        <img src={campusImage} alt="" className="portal-bg-img" />
      </div>
      <div className="portal-overlay" aria-hidden="true" />

      {/* Top Navigation Bar */}
      <header className="portal-header">
        <a href="/" className="portal-brand">
          <span className="portal-emblem" aria-hidden="true">
            <GraduationCap size={21} weight="fill" />
          </span>
          <span className="portal-brand-divider" aria-hidden="true" />
          <span className="portal-brand-title">COLLEGE ERP</span>
        </a>

        <nav className="portal-nav" aria-label="Primary portal navigation">
          <button
            type="button"
            className="portal-nav-btn active"
            onClick={() => navigate('/')}
          >
            <House size={16} weight="fill" />
            <span className="portal-nav-label">Home</span>
          </button>
          <span className="portal-nav-sep" aria-hidden="true" />
          <button
            type="button"
            className="portal-nav-btn"
            onClick={() => setInfoModal('about')}
          >
            <Info size={16} />
            <span className="portal-nav-label">About</span>
          </button>
          <span className="portal-nav-sep" aria-hidden="true" />
          <button
            type="button"
            className="portal-nav-btn"
            onClick={() => setInfoModal('contact')}
          >
            <EnvelopeSimple size={16} />
            <span className="portal-nav-label">Contact</span>
          </button>
          <span className="portal-nav-sep" aria-hidden="true" />
          <button
            type="button"
            className="portal-nav-btn"
            onClick={() => setInfoModal('help')}
          >
            <Question size={16} />
            <span className="portal-nav-label">Help</span>
          </button>
        </nav>
      </header>

      {/* Main Hero & Three Role Cards */}
      <main className="portal-main">
        <div className="portal-hero">
          <h1 className="portal-hero-title">SHREE VENKATESHWARA HI-TECH ENGINEERING COLLEGE</h1>
          <div className="portal-hero-rule" aria-hidden="true">
            <span className="portal-hero-rule-line" />
            <GraduationCap size={22} weight="fill" />
            <span className="portal-hero-rule-line" />
          </div>
          <p className="portal-hero-subtitle">
            Smart Student &amp; Attendance Management System
          </p>
        </div>

        <div className="portal-select-banner">
          <span className="portal-select-line" aria-hidden="true" />
          <span className="portal-select-pill">SELECT YOUR LOGIN PORTAL</span>
          <span className="portal-select-line" aria-hidden="true" />
        </div>

        <div className="role-cards-grid">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <article key={p.key} className="role-card">
                <div className={`role-card-icon ${p.key}`} aria-hidden="true">
                  <Icon size={54} weight="fill" />
                </div>
                <h2 className="role-card-title">{p.title}</h2>
                <p className="role-card-desc">{p.desc}</p>
                <button
                  type="button"
                  className={`role-card-btn ${p.key}`}
                  onClick={() => navigate(p.route)}
                >
                  <span>Login</span>
                  <ArrowRight size={16} weight="bold" />
                </button>
              </article>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="portal-footer">
        &copy; College ERP | Smart Campus Management
      </footer>

      {/* Header Info Modal */}
      <Modal
        isOpen={Boolean(infoModal)}
        onClose={() => setInfoModal(null)}
        title={infoModal ? modalContent[infoModal].title : ''}
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setInfoModal(null)}>
            Close
          </Button>
        }
      >
        <p className="text-secondary" style={{ lineHeight: 1.65 }}>
          {infoModal ? modalContent[infoModal].body : ''}
        </p>
      </Modal>
    </div>
  );
}

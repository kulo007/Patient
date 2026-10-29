'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HeartPulse,
  LayoutDashboard,
  Building2,
  CalendarDays,
  ListOrdered,
  Stethoscope,
  Video,
  Network,
  Tags,
  ReceiptText,
  FolderHeart,
  Siren,
  Users,
  ShieldCheck,
  ScrollText,
  Search,
  Bell,
  X,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export interface NavItemConfig {
  key: string;
  href: string;
  label: string;
  icon: React.ReactNode;
}

export interface NavGroupConfig {
  title: string;
  icon: React.ReactNode;
  items: NavItemConfig[];
}

export const NAVIGATION_GROUPS: NavGroupConfig[] = [
  {
    title: 'Overview',
    icon: <LayoutDashboard size={16} />,
    items: [
      { key: 'dashboard', href: '/hospital/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      { key: 'profile', href: '/hospital/profile', label: 'Hospital profile', icon: <Building2 size={20} /> },
    ],
  },
  {
    title: 'Clinical operations',
    icon: <Stethoscope size={16} />,
    items: [
      { key: 'appts', href: '/hospital/appointments', label: 'Appointments', icon: <CalendarDays size={20} /> },
      { key: 'queue', href: '/hospital/queue', label: 'OPD live queue', icon: <ListOrdered size={20} /> },
      { key: 'doctors', href: '/hospital/doctors', label: 'Doctors & schedules', icon: <Stethoscope size={20} /> },
      { key: 'tele', href: '/hospital/tele', label: 'Teleconsultations', icon: <Video size={20} /> },
    ],
  },
  {
    title: 'Clinical catalog',
    icon: <Network size={16} />,
    items: [
      { key: 'depts', href: '/hospital/depts', label: 'Departments', icon: <Network size={20} /> },
      { key: 'specs', href: '/hospital/specs', label: 'Specialties', icon: <Tags size={20} /> },
      { key: 'svc', href: '/hospital/svc', label: 'Services & tariffs', icon: <ReceiptText size={20} /> },
    ],
  },
  {
    title: 'Records & emergency',
    icon: <Siren size={16} />,
    items: [
      { key: 'records', href: '/hospital/records', label: 'Medical records', icon: <FolderHeart size={20} /> },
      { key: 'emerg', href: '/hospital/emergency', label: 'Emergency & blood bank', icon: <Siren size={20} /> },
    ],
  },
  {
    title: 'Administration',
    icon: <ShieldCheck size={16} />,
    items: [
      { key: 'pats', href: '/hospital/patients', label: 'Registered patients', icon: <Users size={20} /> },
      { key: 'roles', href: '/hospital/roles', label: 'Staff & roles', icon: <ShieldCheck size={20} /> },
      { key: 'audit', href: '/hospital/audit', label: 'Audit logs', icon: <ScrollText size={20} /> },
    ],
  },
];

import { AuthModal } from '@/src/components/modals/AuthModal';

interface AppShellProps {
  children: React.ReactNode;
  pageTitle?: string;
}

export const AppShell: React.FC<AppShellProps> = ({ children, pageTitle }) => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Find active nav item label if title not provided
  const activeNav = NAVIGATION_GROUPS.flatMap((g) => g.items).find((item) =>
    pathname.startsWith(item.href)
  );
  const title = pageTitle || activeNav?.label || 'Dashboard';

  // Determine which group contains the active item
  const currentActiveGroup = NAVIGATION_GROUPS.find((group) =>
    group.items.some(
      (item) =>
        pathname === item.href ||
        (item.href !== '/hospital/dashboard' && pathname.startsWith(item.href))
    )
  )?.title;

  // Sidebar expand / collapse state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Single module expanded state (expanding one collapses any other)
  const [expandedGroup, setExpandedGroup] = useState<string | null>(() => {
    return currentActiveGroup || NAVIGATION_GROUPS[0].title;
  });

  // Automatically expand group matching active route on navigation
  useEffect(() => {
    if (currentActiveGroup) {
      setExpandedGroup(currentActiveGroup);
    }
  }, [pathname, currentActiveGroup]);

  // Flyout menu state for collapsed sidebar
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  const [flyoutPos, setFlyoutPos] = useState<{ top: number } | null>(null);
  const flyoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleCollapsedMouseEnter = (groupTitle: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (flyoutTimeoutRef.current) {
      clearTimeout(flyoutTimeoutRef.current);
      flyoutTimeoutRef.current = null;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    // Anchor flyout aligned with top of the button, constrained within viewport
    const topPos = Math.max(12, Math.min(rect.top, window.innerHeight - 240));
    setFlyoutPos({ top: topPos });
    setHoveredGroup(groupTitle);
  };

  const handleCollapsedMouseLeave = () => {
    flyoutTimeoutRef.current = setTimeout(() => {
      setHoveredGroup(null);
    }, 150);
  };

  const toggleGroup = (groupTitle: string) => {
    setExpandedGroup((prev) => (prev === groupTitle ? null : groupTitle));
  };

  return (
    <div className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="brand-header">
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center w-full">
              <div className="brand-logo" title="EasyMedic">
                <HeartPulse size={18} />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="brand-logo shrink-0">
                <HeartPulse size={18} />
              </div>
              <span className="brand-name truncate">EasyMedic</span>
            </div>
          )}

          {mobileMenuOpen && (
            <button
              className="ml-1 p-1 text-[#5B6670] hover:text-[#0B0F17]"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto space-y-1.5 no-scrollbar">
          {NAVIGATION_GROUPS.map((group) => {
            const isExpanded = expandedGroup === group.title;
            const hasActiveItem = group.items.some(
              (item) =>
                pathname === item.href ||
                (item.href !== '/hospital/dashboard' && pathname.startsWith(item.href))
            );

            if (sidebarCollapsed) {
              const firstItem = group.items[0];
              const isHovered = hoveredGroup === group.title;
              return (
                <div
                  key={group.title}
                  className="nav-group-collapsed"
                  onMouseEnter={(e) => handleCollapsedMouseEnter(group.title, e)}
                  onMouseLeave={handleCollapsedMouseLeave}
                >
                  <Link
                    href={firstItem ? firstItem.href : '#'}
                    className={`nav-collapsed-btn ${hasActiveItem ? 'active' : ''}`}
                    aria-label={group.title}
                    onClick={() => setHoveredGroup(null)}
                  >
                    <span className="shrink-0">{group.icon}</span>
                  </Link>

                  {/* Flyout Submenu */}
                  {isHovered && flyoutPos && (
                    <div
                      className="nav-flyout-menu"
                      style={{ top: `${flyoutPos.top}px` }}
                      onMouseEnter={() => {
                        if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
                      }}
                      onMouseLeave={handleCollapsedMouseLeave}
                    >
                      <div className="nav-flyout-header">
                        <span className="nav-flyout-header-icon">{group.icon}</span>
                        <span>{group.title}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {group.items.map((item) => {
                          const isActive =
                            pathname === item.href ||
                            (item.href !== '/hospital/dashboard' && pathname.startsWith(item.href));
                          return (
                            <Link
                              key={item.key}
                              href={item.href}
                              onClick={() => {
                                setHoveredGroup(null);
                                setMobileMenuOpen(false);
                              }}
                              className={`nav-flyout-item ${isActive ? 'active' : ''}`}
                            >
                              <span className="shrink-0 opacity-70 scale-90">{item.icon}</span>
                              <span className="truncate">{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div key={group.title} className="nav-group">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className={`nav-group-header ${hasActiveItem ? 'has-active' : ''}`}
                  aria-expanded={isExpanded}
                >
                  <span className="flex items-center gap-2">
                    <span className="shrink-0 text-[#059669]">{group.icon}</span>
                    <span>{group.title}</span>
                  </span>
                  <ChevronDown
                    size={14}
                    className={`chevron-icon ${isExpanded ? 'rotated' : ''}`}
                  />
                </button>

                {isExpanded && (
                  <div className="space-y-0.5 pt-1 pb-1 pl-4">
                    {group.items.map((item) => {
                      const isActive =
                        pathname === item.href ||
                        (item.href !== '/hospital/dashboard' && pathname.startsWith(item.href));
                      return (
                        <Link
                          key={item.key}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`nav-item ${isActive ? 'active' : ''}`}
                        >
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer: Expand / Collapse Toggle Button at the bottom */}
        <div className="pt-2 mt-auto border-t border-[var(--bd)]">
          {sidebarCollapsed ? (
            <button
              type="button"
              className="w-full flex items-center justify-center p-2 rounded-lg text-[#5B6670] hover:text-[#059669] hover:bg-[var(--bg)] transition-colors cursor-pointer"
              onClick={() => setSidebarCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#5B6670] hover:text-[#059669] hover:bg-[var(--bg)] transition-colors cursor-pointer"
              onClick={() => setSidebarCollapsed(true)}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={17} />
              <span>Collapse</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="min-w-0 flex flex-col flex-1">
        {/* Top Header */}
        <header className="header-top">
          <div className="flex-1" />


          {/* Hospital Tenant Badge */}
          <span className="badge badge-green hidden lg:inline-flex items-center gap-1">
            <Building2 size={14} />
            Sunrise Multispeciality Hospital
          </span>

          {/* Global Search */}
          <div className="search-box">
            <Search size={16} />
            <input
              className="input-field"
              placeholder="Search patients, doctors, tokens"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Global search"
            />
          </div>

          {/* Notification Bell with Popover */}
          <div className="relative">
            <button
              className="icon-button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="notification-dot" />
            </button>

            {notificationsOpen && (
              <div className="popover-menu">
                <div className="p-2 rounded-lg text-[13px] hover:bg-[#F5F7F6]">
                  <b>ICU beds low:</b> 6 of 20 free
                </div>
                <div className="p-2 rounded-lg text-[13px] hover:bg-[#F5F7F6]">
                  <b>SOS-318</b> ambulance dispatched
                </div>
                <div className="p-2 rounded-lg text-[13px] hover:bg-[#F5F7F6]">
                  <b>Blood stock low:</b> AB- has 1 unit
                </div>
              </div>
            )}
          </div>

          {/* Staff Profile Avatar / Auth Trigger */}
          <button
            type="button"
            className="avatar hover:ring-2 hover:ring-[#059669] transition-all cursor-pointer focus:outline-none"
            title="Hospital Admin Account & Authentication"
            onClick={() => setAuthModalOpen(true)}
            aria-label="Account Settings and Authentication"
          >
            AN
          </button>
        </header>

        {/* Page Content Body */}
        <main className="main-content flex-1">
          {activeNav && (
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E3E8E5] text-[#059669] flex items-center justify-center shadow-xs shrink-0">
                {activeNav.icon}
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#0B0F17] m-0 leading-tight">
                  {pageTitle || activeNav.label}
                </h1>
              </div>
            </div>
          )}
          {children}
        </main>

        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      </div>
    </div>
  );
};

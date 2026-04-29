import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  UserRound,
  FileText,
  Plane,
  Wallet,
  Handshake,
  BarChart3,
  Settings,
  GraduationCap,
  GitBranch,
  Megaphone,
  Calendar,
  Mails,
  ShieldCheck,
  Headset,
} from 'lucide-react';
import { useAuth, UserRole } from '../context/AuthContext';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['admin', 'counsellor'] },
  { name: 'Inbox', href: '/inbox', icon: MessageSquare, roles: ['admin', 'counsellor'] },
  { name: 'Leads', href: '/leads', icon: Users, roles: ['admin'] },
  { name: 'Follow-ups', href: '/follow-ups', icon: Mails, roles: ['admin', 'counsellor'] },
  { name: 'Counseling Pipeline', href: '/counseling', icon: GitBranch, roles: ['admin', 'counsellor'] },
  { name: 'Students', href: '/students', icon: UserRound, roles: ['admin', 'counsellor'] },
  { name: 'Test Preparation', href: '/test-preparation', icon: GraduationCap, roles: ['admin'] },
  { name: 'Applications', href: '/applications', icon: FileText, roles: ['admin', 'counsellor'] },
  { name: 'Calendar', href: '/calendar', icon: Calendar, roles: ['admin', 'counsellor'] },
  { name: 'Visa Processing', href: '/visa-processing', icon: Plane, roles: ['admin', 'counsellor'] },
  { name: 'My Profile', href: '/my-profile', icon: UserRound, roles: ['admin', 'counsellor'] },
  { name: 'Finance', href: '/finance', icon: Wallet, roles: ['admin'] },
  { name: 'Partners', href: '/partners', icon: Handshake, roles: ['admin'] },
  { name: 'Marketing', href: '/marketing', icon: Megaphone, roles: ['admin'] },
  { name: 'Reports', href: '/reports', icon: BarChart3, roles: ['admin'] },
  { name: 'Settings', href: '/settings', icon: Settings, roles: ['admin'] },
];

const roleConfig: Record<UserRole, { label: string; icon: React.ElementType; badge: string }> = {
  admin: { label: 'Admin', icon: ShieldCheck, badge: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400' },
  counsellor: { label: 'Counsellor', icon: Headset, badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' },
  student: { label: 'Student', icon: UserRound, badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
};

interface SidebarProps {
  collapsed: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed }) => {
  const navigate = useNavigate();
  const { user, role } = useAuth();

  const visibleNav = navigation.filter(item => role && item.roles.includes(role));
  const rConfig = role ? roleConfig[role] : null;

  return (
    <div className={`fixed left-0 top-0 h-full ${collapsed ? 'w-[72px]' : 'w-[260px]'} bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col transition-all duration-300 z-30`}>
      <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-gray-800 overflow-hidden">
        <span className="text-xl font-bold text-blue-600 tracking-tight whitespace-nowrap">
          {collapsed ? 'K' : 'KALNET'}
        </span>
      </div>

      <nav className={`flex-1 overflow-y-auto py-4 ${collapsed ? 'px-2' : 'px-3'} space-y-1`}>
        {/* Role section label */}
        {!collapsed && rConfig && (
          <div className="px-3 pb-2">
            <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${rConfig.badge}`}>
              <rConfig.icon size={10} />
              {rConfig.label} View
            </span>
          </div>
        )}

        {visibleNav.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === '/'}
            title={collapsed ? item.name : undefined}
            className={({ isActive }) =>
              `flex items-center ${collapsed ? 'justify-center px-2' : 'px-3'} py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group relative ${
                isActive
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                  : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200'
              }`
            }
          >
            <item.icon className={`w-5 h-5 flex-shrink-0 ${collapsed ? '' : 'mr-3'}`} />
            {!collapsed && <span className="truncate">{item.name}</span>}
            {collapsed && (
              <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50">
                {item.name}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={`${collapsed ? 'p-2' : 'p-4'} border-t border-gray-100 dark:border-gray-800`}>
        <button
          onClick={() => navigate('/my-profile')}
          className={`w-full flex items-center ${collapsed ? 'justify-center' : 'space-x-3 px-2'} rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 py-1.5`}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm">
            {user?.avatar ?? 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name ?? 'User'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate capitalize">{role ?? ''}</p>
            </div>
          )}
        </button>
      </div>
    </div>
  );
};

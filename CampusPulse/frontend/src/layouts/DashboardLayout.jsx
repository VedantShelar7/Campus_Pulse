import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Vote,
  History,
  BarChart3,
  UserCircle,
  LogOut,
  PlusCircle,
  ListChecks,
  Users,
  PieChart,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { pollApi } from '../services/api';

const STUDENT_NAV = [
  { label: 'Overview', to: '/student/dashboard', icon: LayoutDashboard },
  { label: 'Explore Polls', to: '/student/polls', icon: Vote },
  { label: 'My Votes', to: '/student/history', icon: History },
  { label: 'Results', to: '/student/results', icon: BarChart3 },
  { label: 'Profile', to: '/student/profile', icon: UserCircle },
];

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Manage Polls', to: '/admin/polls', icon: ListChecks },
  { label: 'Create Poll', to: '/admin/create-poll', icon: PlusCircle },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Analytics', to: '/admin/analytics', icon: PieChart },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function DashboardLayout({ mode = 'student' }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const navItems = mode === 'admin' ? ADMIN_NAV : STUDENT_NAV;

  useEffect(() => {
    let active = true;
    pollApi
      .list({ status: 'ACTIVE', sort: 'newest' })
      .then((polls) => {
        if (active && Array.isArray(polls)) {
          setNotifications(polls.slice(0, 4));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'info');
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const target = mode === 'admin' ? '/admin/polls' : '/student/polls';
    navigate(`${target}?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  const initials = (user?.fullName || 'CP')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
            <Logo to={mode === 'admin' ? '/admin/dashboard' : '/student/dashboard'} showTagline />
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-4">
            <div className="px-2.5 mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {mode === 'admin' ? 'Admin Console' : 'Student Portal'}
              </span>
              {mode === 'admin' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5]">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              )}
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-sm shadow-indigo-500/20'
                          : 'text-[#64748B] hover:text-[#172033] hover:bg-slate-100/80'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <div className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-xs font-bold text-[#172033] truncate">{user?.fullName}</p>
            <p className="text-[11px] text-[#64748B] truncate">{user?.department}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={mode === 'admin' ? 'Search polls across campus...' : 'Search campus polls by title...'}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100 transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2.5 rounded-xl border border-slate-200/80 text-slate-600 hover:text-[#4F46E5] hover:bg-indigo-50/50 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#0EA5E9] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-elevated py-2 z-50 animate-fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Active Campus Polls
                    </span>
                    <span className="text-xs font-semibold text-[#4F46E5]">{notifications.length} live</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-4 text-xs text-slate-500 text-center">No active polls right now.</p>
                    ) : (
                      notifications.map((p) => (
                        <Link
                          key={p.pollId}
                          to={mode === 'admin' ? '/admin/polls' : `/student/polls/${p.pollId}`}
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#172033] line-clamp-1">{p.title}</p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            {p.category} • {p.totalVotes} votes
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl border border-slate-200/80 hover:bg-slate-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9] text-white text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold text-[#172033] leading-tight">{user?.fullName}</p>
                  <p className="text-[11px] text-[#64748B] leading-tight">{user?.role}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-elevated py-1.5 z-50 animate-fade-in">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-[#172033] truncate">{user?.fullName}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to={mode === 'admin' ? '/admin/settings' : '/student/profile'}
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <UserCircle className="w-4 h-4 text-slate-400" />
                    {mode === 'admin' ? 'Account Settings' : 'My Profile'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { KeyRound, Save, ShieldCheck, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userApi } from '../services/api';
import { DEPARTMENTS, YEARS_OF_STUDY, formatDate } from '../components/UI';

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    studentId: user?.studentId || '',
    department: user?.department || DEPARTMENTS[0],
    yearOfStudy: user?.yearOfStudy || YEARS_OF_STUDY[0],
  });
  const [stats, setStats] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    userApi
      .getProfile()
      .then((data) => {
        if (data?.user) {
          setProfileForm({
            fullName: data.user.fullName || '',
            studentId: data.user.studentId || '',
            department: data.user.department || DEPARTMENTS[0],
            yearOfStudy: data.user.yearOfStudy || YEARS_OF_STUDY[0],
          });
        }
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const data = await userApi.updateProfile(profileForm);
      if (data?.user) {
        updateUserState(data.user);
      }
      showToast('Profile details updated successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    setSavingPw(true);
    try {
      await userApi.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update password.', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">
          {user?.role === 'ADMIN' ? 'Administrator Settings' : 'My Student Profile'}
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage your campus identity details and account security.
        </p>
      </div>

      {/* Identity Summary Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9] text-white flex items-center justify-center">
            <UserCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#172033]">{user?.fullName}</h2>
            <p className="text-sm text-[#64748B]">{user?.email}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {user?.role}
              </span>
              <span>Member since {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        {user?.role === 'STUDENT' && stats && (
          <div className="flex items-center gap-5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/70">
            <div>
              <p className="text-lg font-extrabold text-[#4F46E5]">{stats.pollsParticipated}</p>
              <p className="text-[11px] font-medium text-[#64748B]">Polls Voted</p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <p className="text-lg font-extrabold text-[#0EA5E9]">{stats.participationPercentage}%</p>
              <p className="text-[11px] font-medium text-[#64748B]">Participation</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card space-y-4"
        >
          <h3 className="text-base font-bold text-[#172033]">Account Details</h3>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profileForm.fullName}
              onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              Student / Staff ID
            </label>
            <input
              type="text"
              value={profileForm.studentId}
              onChange={(e) => setProfileForm((p) => ({ ...p, studentId: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              Department
            </label>
            {user?.role === 'ADMIN' ? (
              <input
                type="text"
                value={profileForm.department}
                onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
              />
            ) : (
              <select
                value={profileForm.department}
                onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#4F46E5]"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              Year / Role Level
            </label>
            {user?.role === 'ADMIN' ? (
              <input
                type="text"
                value={profileForm.yearOfStudy}
                onChange={(e) => setProfileForm((p) => ({ ...p, yearOfStudy: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
              />
            ) : (
              <select
                value={profileForm.yearOfStudy}
                onChange={(e) => setProfileForm((p) => ({ ...p, yearOfStudy: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#4F46E5]"
              >
                {YEARS_OF_STUDY.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Password Update Form */}
        <form
          onSubmit={handlePasswordChange}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#4F46E5]" />
            <h3 className="text-base font-bold text-[#172033]">Change Password</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <button
            type="submit"
            disabled={savingPw}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold disabled:opacity-60"
          >
            <KeyRound className="w-4 h-4" />
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

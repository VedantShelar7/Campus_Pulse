import { useCallback, useEffect, useState } from 'react';
import { History, Search, UserCheck, UserX, Users, X } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  CategoryBadge,
  ConfirmDialog,
  DEPARTMENTS,
  EmptyState,
  StatusBadge,
  formatDate,
} from '../components/UI';

export default function ManageStudentsPage() {
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusTarget, setStatusTarget] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [historyStudent, setHistoryStudent] = useState(null);
  const [historyRows, setHistoryRows] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listStudents({ search: search.trim(), department, status });
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || 'Failed to load students.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, department, status, showToast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const confirmStatusToggle = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setUpdatingStatus(true);
    try {
      await adminApi.updateStudentStatus(statusTarget.userId, nextStatus);
      showToast(
        `${statusTarget.fullName}'s account has been ${
          nextStatus === 'ACTIVE' ? 'activated' : 'deactivated'
        }.`,
        'success'
      );
      setStatusTarget(null);
      fetchStudents();
    } catch (err) {
      showToast(err.message || 'Failed to update account status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openHistory = async (student) => {
    setHistoryStudent(student);
    setHistoryRows([]);
    setHistoryLoading(true);
    try {
      const rows = await adminApi.getStudentHistory(student.userId);
      setHistoryRows(Array.isArray(rows) ? rows : []);
    } catch (err) {
      showToast(err.message || 'Failed to load student voting history.', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-[#172033] tracking-tight">Manage Students</h1>
        <p className="text-sm text-[#64748B] mt-1">
          View registered campus voters, filter by department, inspect participation, and manage access.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or student ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-[#4F46E5]"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="ALL">All Account Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-3">
          <div className="h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-100 rounded-xl" />
        </div>
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students found"
          description="Try broadening your search query or department filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">Student ID</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Year</th>
                  <th className="py-3.5 px-4">Votes Cast</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {students.map((s) => (
                  <tr key={s.userId} className="hover:bg-slate-50/60">
                    <td className="py-4 px-5">
                      <p className="font-bold text-[#172033]">{s.fullName}</p>
                      <p className="text-xs text-[#64748B]">{s.email}</p>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs font-semibold text-slate-700">
                      {s.studentId || '—'}
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-[#172033]">{s.department}</td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">{s.yearOfStudy}</td>
                    <td className="py-4 px-4 font-extrabold text-[#4F46E5]">{s.votesCount}</td>
                    <td className="py-4 px-4">
                      <StatusBadge status={s.accountStatus} />
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openHistory(s)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <History className="w-3.5 h-3.5 text-[#4F46E5]" />
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusTarget(s)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            s.accountStatus === 'ACTIVE'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {s.accountStatus === 'ACTIVE' ? (
                            <>
                              <UserX className="w-3.5 h-3.5" /> Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5" /> Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Account Status Modal */}
      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget?.accountStatus === 'ACTIVE' ? 'Deactivate Student Account' : 'Activate Student Account'
        }
        message={
          statusTarget?.accountStatus === 'ACTIVE'
            ? `Deactivating ${statusTarget?.fullName} will immediately block them from signing in or casting votes.`
            : `Reactivate ${statusTarget?.fullName}'s access to Campus Pulse?`
        }
        confirmLabel={statusTarget?.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        tone={statusTarget?.accountStatus === 'ACTIVE' ? 'danger' : 'primary'}
        loading={updatingStatus}
        onConfirm={confirmStatusToggle}
        onCancel={() => setStatusTarget(null)}
      />

      {/* Student Participation History Modal */}
      {historyStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-xl animate-fade-in max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-extrabold text-[#172033]">
                  {historyStudent.fullName} — Voting History
                </h3>
                <p className="text-xs text-[#64748B]">
                  {historyStudent.studentId} • {historyStudent.department}
                </p>
              </div>
              <button
                onClick={() => setHistoryStudent(null)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto py-4 flex-1 space-y-3">
              {historyLoading ? (
                <p className="text-sm text-[#64748B] text-center py-6">Loading voting records...</p>
              ) : historyRows.length === 0 ? (
                <p className="text-sm text-[#64748B] text-center py-6">
                  This student has not voted in any polls yet.
                </p>
              ) : (
                historyRows.map((row) => (
                  <div
                    key={row.voteId}
                    className="p-4 rounded-xl border border-slate-200/80 bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <CategoryBadge category={row.category} />
                        <StatusBadge status={row.effectiveStatus} />
                      </div>
                      <p className="text-sm font-bold text-[#172033]">{row.pollTitle}</p>
                      <p className="text-xs text-[#4F46E5] font-semibold mt-0.5">
                        Selected: {row.optionText}
                      </p>
                    </div>
                    <span className="text-xs text-[#64748B] shrink-0">
                      {formatDate(row.votedAt, true)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

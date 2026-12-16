import React, { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { userService } from '../services/userService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AccountSettingsForm() {
  const { user, updateUserState } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    city: user?.city || 'Chennai',
    bio: user?.bio || '',
    email_notifications: user?.email_notifications ?? true,
    current_password: '',
    new_password: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        bio: form.bio.trim(),
        email_notifications: form.email_notifications,
      };
      if (form.new_password) {
        payload.current_password = form.current_password;
        payload.new_password = form.new_password;
      }
      const updated = await userService.updateProfile(payload);
      updateUserState(updated);
      setForm((prev) => ({ ...prev, current_password: '', new_password: '' }));
      toast.success('Account settings updated!');
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8 shadow-card max-w-2xl space-y-6"
    >
      <div>
        <h2 className="text-lg font-extrabold text-navy-900">Profile & Account Settings</h2>
        <p className="text-sm text-navy-500 mt-0.5">
          Keep your contact information accurate so{' '}
          {user?.role === 'owner' ? 'tenants' : 'property owners'} can reach you easily.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
            Email (Read-only)
          </label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full rounded-xl border border-navy-100 bg-navy-50 px-3.5 py-2.5 text-sm text-navy-500 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
            Primary City
          </label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
          Short Bio / Preferences
        </label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Tell owners or tenants a bit about yourself..."
          className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={form.email_notifications}
          onChange={(e) => setForm({ ...form, email_notifications: e.target.checked })}
          className="w-4 h-4 rounded border-navy-300 text-emerald-600 focus:ring-emerald-500"
        />
        <span className="text-sm font-medium text-navy-800">
          Receive email updates about enquiries and saved listings
        </span>
      </label>

      <div className="pt-4 border-t border-navy-100">
        <h3 className="text-sm font-bold text-navy-900 mb-3">Change Password (Optional)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            value={form.current_password}
            onChange={(e) => setForm({ ...form, current_password: e.target.value })}
            placeholder="Current password"
            className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="password"
            value={form.new_password}
            onChange={(e) => setForm({ ...form, new_password: e.target.value })}
            placeholder="New password (min 8 chars)"
            className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
      >
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" /> Save Changes
          </>
        )}
      </button>
    </form>
  );
}

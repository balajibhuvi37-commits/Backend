import React, { useState } from 'react';
import { Calendar, Loader2, Send, X } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import { extractErrorMessage, formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function EnquiryModal({ property, isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const [phone, setPhone] = useState(user?.phone || '');
  const [moveInDate, setMoveInDate] = useState('');
  const [message, setMessage] = useState(
    `Hi, I'm interested in "${property?.title}" in ${property?.location}. Could we schedule a property visit this week?`
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !property) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await enquiryService.createEnquiry({
        property_id: property.id,
        phone: phone.trim() || undefined,
        move_in_date: moveInDate || undefined,
        message: message.trim(),
      });
      toast.success('Enquiry sent to the property owner!');
      onSuccess?.(saved);
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9998] bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-navy-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-navy-900 text-white">
          <div>
            <h3 className="text-lg font-bold">Contact Property Owner</h3>
            <p className="text-xs text-navy-200 mt-0.5 line-clamp-1">
              {property.title} · {formatINR(property.rent)}/mo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-navy-200 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                Your Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
                className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                Preferred Move-in
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="w-full rounded-xl border border-navy-200 pl-9 pr-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
              Message to Owner
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              placeholder="Introduce yourself, mention preferred visit slots or family/work details..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-navy-200 px-4 py-2.5 text-sm font-semibold text-navy-700 hover:bg-navy-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Send Enquiry
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

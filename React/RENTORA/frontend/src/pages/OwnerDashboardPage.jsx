import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  PlusCircle,
  Settings,
  Trash2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import AccountSettingsForm from '../components/AccountSettingsForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { propertyService } from '../services/propertyService';
import { enquiryService } from '../services/enquiryService';
import { extractErrorMessage, formatINR, resolveImageUrl } from '../services/api';

const ENQUIRY_STATUSES = ['pending', 'contacted', 'scheduled', 'closed'];

export default function OwnerDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'listings');

  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [propsRes, enqRes] = await Promise.all([
        propertyService.getOwnerProperties({ limit: 50 }),
        enquiryService.getOwnerEnquiries(),
      ]);
      setProperties(propsRes.items || []);
      setEnquiries(enqRes || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load owner dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleStatusToggle = async (prop, newStatus) => {
    try {
      const updated = await propertyService.updateProperty(prop.id, {
        availability_status: newStatus,
      });
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? updated : p)));
      toast.success(`Listing marked as ${newStatus}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (propId) => {
    if (!window.confirm('Are you sure you want to permanently delete this property listing?')) {
      return;
    }
    setDeletingId(propId);
    try {
      await propertyService.deleteProperty(propId);
      setProperties((prev) => prev.filter((p) => p.id !== propId));
      setEnquiries((prev) => prev.filter((e) => e.property_id !== propId));
      toast.success('Property deleted successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleEnquiryStatusChange = async (enqId, status) => {
    try {
      const updated = await enquiryService.updateEnquiryStatus(enqId, status);
      setEnquiries((prev) => prev.map((e) => (e.id === enqId ? updated : e)));
      toast.success('Enquiry status updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const availableCount = properties.filter((p) => p.availability_status === 'available').length;

  const tabs = [
    { id: 'listings', label: 'My Properties', icon: Building2, badge: properties.length },
    { id: 'enquiries', label: 'Tenant Enquiries', icon: MessageSquare, badge: enquiries.length },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  return (
    <DashboardLayout
      title={`Owner Studio · ${user?.full_name || ''}`}
      subtitle="Publish Chennai properties, track availability, and respond to tenant enquiries."
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      action={
        <Link
          to="/add-property"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> Add New Property
        </Link>
      }
    >
      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <StatCard icon={Building2} label="Total Properties" value={properties.length} accent="navy" />
        <StatCard icon={CheckCircle2} label="Active Available" value={availableCount} accent="emerald" />
        <StatCard icon={MessageSquare} label="Enquiries Received" value={enquiries.length} accent="amber" />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your owner dashboard..." />
      ) : (
        <>
          {activeTab === 'listings' && (
            <div>
              {properties.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="No properties listed yet"
                  description="List your Chennai apartment, independent house, or villa and start receiving direct tenant enquiries."
                  actionLabel="Add Your First Property"
                  actionTo="/add-property"
                />
              ) : (
                <div className="space-y-4">
                  {properties.map((prop) => {
                    const img =
                      prop.images && prop.images.length > 0
                        ? resolveImageUrl(prop.images[0])
                        : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80';
                    return (
                      <div
                        key={prop.id}
                        className="rounded-2xl border border-navy-100 bg-white p-4 sm:p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                      >
                        <div className="flex flex-col sm:flex-row items-start gap-4">
                          <img
                            src={img}
                            alt={prop.title}
                            className="w-full sm:w-36 h-28 rounded-xl object-cover shrink-0 bg-navy-100"
                          />
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-lg px-2.5 py-0.5 text-xs font-bold uppercase ${
                                  prop.availability_status === 'available'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : prop.availability_status === 'rented'
                                      ? 'bg-navy-100 text-navy-800'
                                      : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {prop.availability_status}
                              </span>
                              <span className="text-xs font-semibold text-navy-500">
                                {prop.bhk} BHK · {prop.property_type} · {prop.area} sq.ft
                              </span>
                            </div>

                            <Link
                              to={`/properties/${prop.id}`}
                              className="block text-lg font-bold text-navy-900 hover:text-emerald-600"
                            >
                              {prop.title}
                            </Link>

                            <p className="text-xs text-navy-500 flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                              {prop.location}, {prop.city}
                            </p>

                            <p className="text-base font-extrabold text-emerald-600">
                              {formatINR(prop.rent)}/month
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0">
                          <select
                            value={prop.availability_status}
                            onChange={(e) => handleStatusToggle(prop, e.target.value)}
                            className="rounded-xl border border-navy-200 px-3 py-2 text-xs font-bold text-navy-800 focus:border-emerald-500 focus:outline-none"
                            aria-label="Listing availability status"
                          >
                            <option value="available">Available</option>
                            <option value="rented">Rented</option>
                            <option value="paused">Paused</option>
                          </select>

                          <Link
                            to={`/properties/${prop.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 px-3 py-2 text-xs font-bold text-navy-700 hover:bg-navy-50"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Link>

                          <Link
                            to={`/owner/edit-property/${prop.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2 text-xs font-bold text-white hover:bg-navy-800"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </Link>

                          <button
                            type="button"
                            disabled={deletingId === prop.id}
                            onClick={() => handleDelete(prop.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'enquiries' && (
            <div>
              {enquiries.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="No enquiries received yet"
                  description="Once tenants enquire about your listed homes, their contact details and visit requests will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-navy-900">{enq.name}</span>
                          <span className="text-xs text-navy-400">
                            · {new Date(enq.created_at).toLocaleDateString('en-IN')}
                          </span>
                        </div>

                        {enq.property && (
                          <Link
                            to={`/properties/${enq.property.id}`}
                            className="inline-block text-xs font-bold text-emerald-700 hover:underline"
                          >
                            Property: {enq.property.title} ({enq.property.location})
                          </Link>
                        )}

                        <p className="text-sm text-navy-700">{enq.message}</p>

                        <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-navy-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            {enq.phone}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-emerald-600" />
                            {enq.email}
                          </span>
                          {enq.move_in_date && (
                            <span className="text-emerald-700">
                              Move-in: {enq.move_in_date}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-navy-400 mb-1">
                          Enquiry Status
                        </label>
                        <select
                          value={enq.status}
                          onChange={(e) => handleEnquiryStatusChange(enq.id, e.target.value)}
                          className="rounded-xl border border-navy-200 px-3 py-2 text-xs font-bold text-navy-800 uppercase focus:border-emerald-500 focus:outline-none"
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && <AccountSettingsForm />}
        </>
      )}
    </DashboardLayout>
  );
}

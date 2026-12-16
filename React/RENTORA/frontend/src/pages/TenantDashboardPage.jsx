import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Compass,
  Heart,
  Mail,
  MessageSquare,
  Phone,
  Settings,
  User,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import PropertyCard from '../components/PropertyCard';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import AccountSettingsForm from '../components/AccountSettingsForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../hooks/useFavorites';
import { enquiryService } from '../services/enquiryService';
import { formatINR, resolveImageUrl } from '../services/api';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  contacted: 'bg-sky-100 text-sky-800',
  scheduled: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-navy-100 text-navy-700',
};

export default function TenantDashboardPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  const { favorites, loading: favLoading, isFavorited, toggleFavorite } = useFavorites();
  const [enquiries, setEnquiries] = useState([]);
  const [enqLoading, setEnqLoading] = useState(true);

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

  useEffect(() => {
    let active = true;
    async function loadEnquiries() {
      setEnqLoading(true);
      try {
        const items = await enquiryService.getMyEnquiries();
        if (active) setEnquiries(items);
      } catch {
        if (active) setEnquiries([]);
      } finally {
        if (active) setEnqLoading(false);
      }
    }
    loadEnquiries();
    return () => {
      active = false;
    };
  }, []);

  const tabs = [
    { id: 'overview', label: 'Profile Overview', icon: User },
    { id: 'favorites', label: 'Saved Homes', icon: Heart, badge: favorites.length },
    { id: 'enquiries', label: 'My Enquiries', icon: MessageSquare, badge: enquiries.length },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.full_name || 'Tenant'}`}
      subtitle="Manage your saved Chennai rentals, track enquiries, and update your profile."
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      action={
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
        >
          <Compass className="w-4 h-4" /> Browse Rentals
        </Link>
      }
    >
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <StatCard icon={Heart} label="Saved Favorites" value={favorites.length} accent="emerald" />
            <StatCard icon={MessageSquare} label="Enquiries Sent" value={enquiries.length} accent="navy" />
            <StatCard
              icon={Calendar}
              label="Visits Scheduled"
              value={enquiries.filter((e) => e.status === 'scheduled').length}
              accent="amber"
            />
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
            <h2 className="text-lg font-extrabold text-navy-900 mb-4">Your Tenant Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-navy-400">Full Name</p>
                <p className="font-semibold text-navy-900 mt-1">{user?.full_name}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-navy-400">Email</p>
                <p className="font-semibold text-navy-900 mt-1">{user?.email}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-navy-400">Phone</p>
                <p className="font-semibold text-navy-900 mt-1">{user?.phone}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-navy-400">City</p>
                <p className="font-semibold text-navy-900 mt-1">{user?.city || 'Chennai'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'favorites' && (
        <div>
          {favLoading ? (
            <LoadingSpinner label="Loading your saved homes..." />
          ) : favorites.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No saved properties yet"
              description="Tap the heart icon on any Chennai property card to shortlist your favorite homes here."
              actionLabel="Explore Properties"
              actionTo="/explore"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((fav) => (
                <PropertyCard
                  key={fav.id}
                  property={fav.property}
                  isFavorited={isFavorited(fav.property.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'enquiries' && (
        <div>
          {enqLoading ? (
            <LoadingSpinner label="Loading your enquiries..." />
          ) : enquiries.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No enquiries sent yet"
              description="Open any property details page and send an enquiry to connect directly with the owner."
              actionLabel="Find Homes"
              actionTo="/explore"
            />
          ) : (
            <div className="space-y-4">
              {enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    {enq.property?.image && (
                      <img
                        src={resolveImageUrl(enq.property.image)}
                        alt={enq.property.title}
                        className="w-24 h-20 rounded-xl object-cover shrink-0 bg-navy-100"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-0.5 text-xs font-bold uppercase ${
                            STATUS_BADGE[enq.status] || 'bg-navy-100 text-navy-700'
                          }`}
                        >
                          {enq.status}
                        </span>
                        <span className="text-xs text-navy-400">
                          {new Date(enq.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {enq.property ? (
                        <Link
                          to={`/properties/${enq.property.id}`}
                          className="block text-base font-bold text-navy-900 hover:text-emerald-600"
                        >
                          {enq.property.title} · {formatINR(enq.property.rent)}/mo
                        </Link>
                      ) : (
                        <p className="text-base font-bold text-navy-900">Property Listing</p>
                      )}

                      <p className="text-sm text-navy-600">{enq.message}</p>
                      {enq.move_in_date && (
                        <p className="text-xs font-semibold text-emerald-700">
                          Preferred Move-in: {enq.move_in_date}
                        </p>
                      )}
                    </div>
                  </div>

                  {enq.owner_name && (
                    <div className="rounded-xl bg-navy-50 px-4 py-3 text-xs space-y-1 shrink-0 md:min-w-[210px]">
                      <p className="font-bold text-navy-900">Owner: {enq.owner_name}</p>
                      {enq.owner_phone && (
                        <p className="flex items-center gap-1.5 text-navy-700">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          {enq.owner_phone}
                        </p>
                      )}
                      {enq.owner_email && (
                        <p className="flex items-center gap-1.5 text-navy-700">
                          <Mail className="w-3.5 h-3.5 text-emerald-600" />
                          {enq.owner_email}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && <AccountSettingsForm />}
    </DashboardLayout>
  );
}

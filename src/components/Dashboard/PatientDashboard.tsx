import React, { useEffect, useMemo, useState } from 'react';
// Using more consistent icon imports
import {
  ShieldCheck,
  Eye,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Save,
  ArrowRight,
  Settings2,
  History,
  Lock
} from 'lucide-react';
import StatCard from '../Shared/StatCard';

// --- UI: Encrypted / Unencrypted Badge ---
const EncryptedBadge = ({ isEncrypted }: { isEncrypted: boolean | undefined }) => {
  if (isEncrypted === true) {
    return (
      <div className="flex items-center space-x-2 py-1 px-3 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
        <Lock className="w-4 h-4" />
        <span>Encrypted</span>
      </div>
    );
  }

  if (isEncrypted === false) {
    return (
      <div className="flex items-center space-x-2 py-1 px-3 rounded-full text-sm font-medium bg-rose-100 text-rose-800">
        <AlertCircle className="w-4 h-4" />
        <span>Unencrypted</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 py-1 px-3 rounded-full text-sm font-medium bg-zinc-100 text-zinc-800">
      <Clock className="w-4 h-4" />
      <span>Unknown</span>
    </div>
  );
};

// --- Toggle ---
const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    aria-pressed={checked}
    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
      checked ? 'bg-indigo-600' : 'bg-zinc-300'
    }`}
  >
    <span
      className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ease-in-out ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

type ApiScan = {
  _id: string;
  patientId: string;
  originalName?: string;
  isEncrypted?: boolean;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ConsentSettingsType = {
  allowScanSharing: boolean;
  allowAITraining: boolean;
};

export default function PatientDashboard() {
  // Consent settings local UI
  const [consentSettings, setConsentSettings] = useState<ConsentSettingsType>({
    allowScanSharing: true,
    allowAITraining: false
  });
  const [editedConsentSettings, setEditedConsentSettings] = useState<ConsentSettingsType>(consentSettings);

  // Scans from API
  const [scans, setScans] = useState<ApiScan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Consent fetch/save states
  const [consentLoading, setConsentLoading] = useState<boolean>(true);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [savingConsent, setSavingConsent] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // No audit API provided
  const patientAuditEvents: Array<any> = [];

  const username = localStorage.getItem('username') || 'newuser';
  const scansApiUrl = `http://localhost:5000/api/api/patient/${encodeURIComponent(username)}/scans`;
  const consentApiUrl = `http://localhost:5000/api/api/patient/${encodeURIComponent(username)}/consent`;

  // Fetch scans
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchScans = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(scansApiUrl, { method: 'GET', signal });
        if (!res.ok) {
          throw new Error(`API responded with ${res.status}`);
        }
        const data = await res.json();
        if (Array.isArray(data.scans)) {
          setScans(data.scans);
        } else {
          setScans([]);
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to fetch scans');
          setScans([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchScans();
    return () => controller.abort();
  }, [scansApiUrl]);

  // Fetch consent settings on mount
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchConsent = async () => {
      setConsentLoading(true);
      setConsentError(null);
      try {
        const res = await fetch(consentApiUrl, { method: 'GET', signal });
        if (!res.ok) {
          throw new Error(`Consent API responded with ${res.status}`);
        }
        const data = await res.json();
        // Expecting { username, consentSettings: { allowAITraining, allowScanSharing } }
        if (data && data.consentSettings) {
          const fetched: ConsentSettingsType = {
            allowScanSharing: !!data.consentSettings.allowScanSharing,
            allowAITraining: !!data.consentSettings.allowAITraining
          };
          setConsentSettings(fetched);
          setEditedConsentSettings(fetched);
        } else {
          // no consent settings returned: keep defaults but show neutral state
          setConsentError(null);
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setConsentError(err.message || 'Failed to fetch consent settings');
        }
      } finally {
        setConsentLoading(false);
      }
    };

    fetchConsent();
    return () => controller.abort();
  }, [consentApiUrl]);

  const handleConsentChange = (setting: keyof ConsentSettingsType) => {
    setEditedConsentSettings(prev => ({ ...prev, [setting]: !prev[setting] }));
    setSaveSuccess(null);
  };

  const handleSaveChanges = async () => {
    setSavingConsent(true);
    setConsentError(null);
    setSaveSuccess(null);

    try {
      const res = await fetch(consentApiUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editedConsentSettings)
      });

      if (!res.ok) {
        // try to get json message if any
        let message = `Server responded with ${res.status}`;
        try {
          const j = await res.json();
          if (j && j.error) message = j.error;
          if (j && j.message) message = j.message;
        } catch (e) {
          // ignore json parse errors
        }
        throw new Error(message);
      }

      const data = await res.json();
      // Backend returns updated consentSettings in `consentSettings` field per your spec
      if (data && data.consentSettings) {
        const updated: ConsentSettingsType = {
          allowScanSharing: !!data.consentSettings.allowScanSharing,
          allowAITraining: !!data.consentSettings.allowAITraining
        };
        setConsentSettings(updated);
        setEditedConsentSettings(updated);
        setSaveSuccess('Consent settings updated');
      } else {
        // Fallback: assume optimistic update
        setConsentSettings(editedConsentSettings);
        setSaveSuccess('Consent settings updated');
      }
    } catch (err: any) {
      setConsentError(err.message || 'Failed to save consent settings');
    } finally {
      setSavingConsent(false);
      // clear the success message after a short delay
      setTimeout(() => setSaveSuccess(null), 2500);
    }
  };

  const hasChanges = useMemo(
    () => JSON.stringify(consentSettings) !== JSON.stringify(editedConsentSettings),
    [consentSettings, editedConsentSettings]
  );

  return (
    <main className="font-sans bg-zinc-50 min-h-screen">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="space-y-8">
          {/* --- Header --- */}
          <header>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900">Dashboard</h1>
            <p className="text-base sm:text-lg text-zinc-600 mt-2">
              Welcome back, <span className="font-semibold text-indigo-600">{username}</span>. Manage your data and view your records.
            </p>
          </header>

          {/* --- Stats Grid --- */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <StatCard title="Total Scans" value={scans.length} icon={FileText} color="indigo" />
            <StatCard title="Access Events" value={patientAuditEvents.length} icon={Eye} color="violet" />
            <StatCard title="Privacy Status" value={scans.some(s => s.isEncrypted) ? 'Encrypted' : 'Not Encrypted'} icon={ShieldCheck} color="emerald" />
          </section>

          {/* --- Main Content Grid --- */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            {/* --- Medical Records (Primary Column) --- */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-md border border-zinc-200/80 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-zinc-800 mb-4">My Medical Scans</h2>

              <div className="flow-root">
                {/* scrollable list */}
                <div className="text-sm text-zinc-500 mb-3">
                  {loading && 'Loading scans...'}
                  {error && <span className="text-rose-600">Error: {error}</span>}
                  {!loading && !error && scans.length === 0 && <span>No scans returned from the API.</span>}
                </div>

                <ul className="divide-y divide-zinc-200 max-h-[40vh] sm:max-h-[36vh] md:max-h-[48vh] lg:max-h-[42rem] overflow-y-auto">
                  {scans.map((scan) => {
                    const created = scan.createdAt ? new Date(scan.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Unknown date';
                    const title = scan.type ? `${scan.type} Scan` : (scan.originalName || 'Scan');
                    return (
                      <li key={scan._id} className="py-4 group transition-all duration-300 hover:bg-zinc-50 px-2 sm:px-6">
                        <div className="flex items-center space-x-3 sm:space-x-4">
                          <div className="flex-shrink-0 p-3 bg-indigo-100 rounded-full sm:w-12 sm:h-12">
                            <FileText className="w-6 h-6 text-indigo-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm sm:text-md font-semibold text-zinc-800 truncate">{title}</p>
                            <p className="text-xs sm:text-sm text-zinc-500 truncate">
                              {scan.originalName ? scan.originalName : 'No original filename'} • {created}
                            </p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="hidden sm:block">
                              <EncryptedBadge isEncrypted={scan.isEncrypted} />
                            </div>
                            <div className="sm:hidden">
                              <EncryptedBadge isEncrypted={scan.isEncrypted} />
                            </div>
                            <button
                              aria-label={`Open scan ${scan._id}`}
                              className="p-2 text-zinc-400 rounded-full hover:bg-zinc-200 hover:text-zinc-600 transition-all"
                            >
                              <ArrowRight className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* --- Consent Manager (Secondary Column) --- */}
            <div className="bg-white rounded-xl shadow-md border border-zinc-200/80 p-4 sm:p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <Settings2 className="w-5 h-5 text-zinc-700" />
                <h2 className="text-lg font-bold text-zinc-800">Consent Manager</h2>
              </div>
              <p className="text-sm text-zinc-600">Control how your data is used and shared across the network.</p>

              <div className="pt-2">
                {consentLoading ? (
                  <div className="text-sm text-zinc-500 py-2">Loading consent settings...</div>
                ) : consentError ? (
                  <div className="text-sm text-rose-600 py-2">Error: {consentError}</div>
                ) : (
                  <div className="space-y-4 pt-2 border-t border-zinc-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-zinc-700 text-sm sm:text-base">Scan Sharing</h3>
                        <p className="text-xs sm:text-sm text-zinc-500">Allow sharing with other hospital doctors in case of medical urgencies.</p>
                      </div>
                      <div className="ml-2">
                        <ToggleSwitch checked={editedConsentSettings.allowScanSharing} onChange={() => handleConsentChange('allowScanSharing')} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-zinc-700 text-sm sm:text-base">AI Training</h3>
                        <p className="text-xs sm:text-sm text-zinc-500">Allow use of scan without sharing personal data for AI model training.</p>
                      </div>
                      <div className="ml-2">
                        <ToggleSwitch checked={editedConsentSettings.allowAITraining} onChange={() => handleConsentChange('allowAITraining')} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={handleSaveChanges}
                  disabled={!hasChanges || savingConsent || consentLoading}
                  className="w-full flex items-center justify-center space-x-2 bg-indigo-600 text-white font-semibold py-2.5 rounded-lg transition-all duration-300 ease-in-out hover:bg-indigo-700 disabled:bg-zinc-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  aria-disabled={!hasChanges || savingConsent || consentLoading}
                >
                  <Save className="w-5 h-5" />
                  <span className="text-sm">
                    {savingConsent ? 'Saving...' : hasChanges ? 'Save Changes' : 'All Saved'}
                  </span>
                </button>

                <div className="mt-2 min-h-[1.25rem] text-center">
                  {saveSuccess && <div className="text-emerald-600 text-sm">{saveSuccess}</div>}
                  {!saveSuccess && consentError && <div className="text-rose-600 text-sm">{consentError}</div>}
                </div>
              </div>
            </div>
          </section>

          {/* --- Audit Log --- */}
          <section className="bg-white rounded-xl shadow-md border border-zinc-200/80 p-4 sm:p-6">
            <div className="flex items-center space-x-3 mb-4">
              <History className="w-5 h-5 text-zinc-700" />
              <h2 className="text-lg font-bold text-zinc-800">Access Audit Log</h2>
            </div>

            <div className="space-y-3 max-h-[28vh] sm:max-h-[32vh] md:max-h-72 overflow-y-auto">
              <div className="text-center text-zinc-500 py-6">No audit events available.</div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

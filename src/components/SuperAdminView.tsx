import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  FileText,
  Moon,
  Palette,
  RotateCcw,
  Shield,
  ShoppingCart,
  Store,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatINR, useBoutique } from '../context/BoutiqueContext';
import { DATABASE_COLLECTIONS, ORDER_STATUS_FLOW, THEME_PRESETS } from '../data/seedData';
import { OrderStatus, StaffMember, ThemeConfig } from '../types/boutique';

type SuperTab = 'staff' | 'orders' | 'theme' | 'store' | 'audit' | 'backups';

export function SuperAdminView() {
  const {
    boutiqueInfo,
    updateBoutiqueInfo,
    theme,
    setTheme,
    applyThemePreset,
    resetTheme,
    toggleDarkMode,
    orders,
    updateOrderStatus,
    decideReturnOrExchange,
    products,
    customers,
    staff,
    registerStaffWithLoginId,
    updateStaffMember,
    auditLogs,
    syncLogs,
    offlineQueue,
    setInvoiceOrder,
    exportBackupJson,
    notify,
  } = useBoutique();

  const [tab, setTab] = useState<SuperTab>('staff');
  const [storeForm, setStoreForm] = useState(boutiqueInfo);

  // Full Staff Registration & Login ID Generator
  const [newStaff, setNewStaff] = useState({
    name: '',
    mobile: '',
    email: '',
    govId: '',
    address: '',
    emergencyContact: '',
    shift: 'Full Day' as StaffMember['shift'],
    role: 'POS Cashier' as StaffMember['role'],
    customPasscode: '',
  });
  const [lastIssued, setLastIssued] = useState<StaffMember | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState<'all' | 'online' | 'offline' | 'pending-return'>('all');

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
    .reduce((s, o) => s + o.grandTotal, 0);

  const onlineRevenue = orders
    .filter((o) => o.channel === 'online' && o.status !== 'Cancelled' && o.status !== 'Refunded')
    .reduce((s, o) => s + o.grandTotal, 0);

  const offlineRevenue = orders
    .filter((o) => o.channel === 'offline' && o.status !== 'Cancelled' && o.status !== 'Refunded')
    .reduce((s, o) => s + o.grandTotal, 0);

  const pendingReturnsCount = orders.filter(
    (o) => o.status === 'Return Requested' || o.returnDecision === 'Pending Review'
  ).length;

  // Accurate Staff-Wise Billing Calculation (by Login ID)
  const staffBillingSummary = useMemo(() => {
    return staff.map((member) => {
      const syncedBills = orders.filter(
        (o) =>
          o.channel === 'offline' &&
          o.status !== 'Cancelled' &&
          o.status !== 'Refunded' &&
          (o.staffId === member.id || o.staffLoginId === member.loginId)
      );
      const pendingBills = offlineQueue
        .filter(
          (q) =>
            q.syncStatus !== 'synced' &&
            (q.order.staffId === member.id || q.order.staffLoginId === member.loginId)
        )
        .map((q) => q.order);

      const totalBilled = syncedBills.reduce((s, o) => s + o.grandTotal, 0);
      const pendingTotal = pendingBills.reduce((s, o) => s + o.grandTotal, 0);
      const cashTotal = syncedBills.reduce((s, o) => {
        if (o.paymentBreakdown) return s + o.paymentBreakdown.cash;
        return o.paymentMethod === 'Cash' ? s + o.grandTotal : s;
      }, 0);
      const digitalTotal = Math.max(0, totalBilled - cashTotal);

      return {
        member,
        billCount: syncedBills.length,
        pendingCount: pendingBills.length,
        cashTotal,
        digitalTotal,
        totalBilled,
        pendingTotal,
      };
    });
  }, [staff, orders, offlineQueue]);

  const handleRegisterStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.name.trim() || !newStaff.mobile.trim()) return;
    const created = registerStaffWithLoginId({
      name: newStaff.name.trim(),
      mobile: newStaff.mobile.trim(),
      email: newStaff.email.trim() || 'staff@boutique360.in',
      govId: newStaff.govId.trim() || 'Pending KYC',
      address: newStaff.address.trim() || 'Hyderabad',
      emergencyContact: newStaff.emergencyContact.trim() || newStaff.mobile.trim(),
      shift: newStaff.shift,
      role: newStaff.role,
      active: true,
      customPasscode: newStaff.customPasscode.trim() || undefined,
      permissions: {
        billing: newStaff.role !== 'Inventory Lead',
        inventory: newStaff.role !== 'POS Cashier',
        orders: true,
        products: newStaff.role !== 'POS Cashier',
        reports: newStaff.role === 'Store Manager' || newStaff.role === 'Owner' || newStaff.role === 'Super Admin',
        customers: true,
      },
    });
    setLastIssued(created);
    setNewStaff({
      name: '',
      mobile: '',
      email: '',
      govId: '',
      address: '',
      emergencyContact: '',
      shift: 'Full Day',
      role: 'POS Cashier',
      customPasscode: '',
    });
  };

  const copyCredentials = async (s: StaffMember) => {
    const text = `Boutique360 Staff Login — ${s.name} (${s.role})\nLogin ID: ${s.loginId}\nPasscode: ${s.passcode}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(s.id);
    notify(`Copied login credentials for ${s.name}`);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'online') return o.channel === 'online';
    if (orderFilter === 'offline') return o.channel === 'offline';
    if (orderFilter === 'pending-return') {
      return o.status === 'Return Requested' || o.returnDecision === 'Pending Review';
    }
    return true;
  });

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    updateBoutiqueInfo(storeForm);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b b360-border">
        <div>
          <div className="text-xs b360-muted">
            Super Admin (Store Owner) · {boutiqueInfo.licenseTier}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold b360-ink mt-0.5">
            Owner Control Center
          </h1>
        </div>
        <button
          type="button"
          onClick={exportBackupJson}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Download Backup JSON
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Revenue', value: formatINR(totalRevenue), sub: `${orders.length} orders` },
          { label: 'Online App Orders', value: formatINR(onlineRevenue), sub: 'Synced live' },
          { label: 'Offline POS Sales', value: formatINR(offlineRevenue), sub: 'Tracked by Staff ID' },
          { label: 'Pending Returns', value: String(pendingReturnsCount), sub: 'Exchange / Refund' },
          { label: 'Registered Staff', value: String(staff.length), sub: `${customers.length} customers · ${products.length} SKUs` },
        ].map((k) => (
          <div key={k.label} className="p-4 rounded-lg border b360-border b360-surface">
            <div className="text-xs b360-muted">{k.label}</div>
            <div className="text-lg sm:text-xl font-semibold b360-ink mt-1 tabular-nums truncate">
              {k.value}
            </div>
            <div className="text-[11px] b360-muted mt-0.5 truncate">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Sub Navigation */}
      <div className="flex items-center gap-1 p-1 rounded-lg b360-surface border b360-border w-fit max-w-full overflow-x-auto text-xs">
        {(
          [
            { id: 'staff', label: 'Staff Logins & Tally', icon: Users },
            { id: 'orders', label: `Orders & Decisions (${pendingReturnsCount})`, icon: ShoppingCart },
            { id: 'theme', label: 'App Theme Studio', icon: Palette },
            { id: 'store', label: 'Store Details', icon: Store },
            { id: 'audit', label: `Audit Logs (${auditLogs.length})`, icon: Shield },
            { id: 'backups', label: 'Backups & Schema', icon: Database },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id ? 'b360-btn-primary' : 'b360-muted hover:b360-ink'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. STAFF REGISTRATION, LOGIN ID GENERATOR & BILLING TALLY */}
      {tab === 'staff' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Full-Detail Staff Registration Form */}
            <form
              onSubmit={handleRegisterStaff}
              className="lg:col-span-5 p-5 rounded-xl border b360-border b360-surface space-y-3.5 text-xs"
            >
              <div className="flex items-center gap-2 pb-2 border-b b360-border">
                <UserPlus className="w-4 h-4 b360-primary-text" />
                <h2 className="font-sans text-sm font-semibold b360-ink">
                  Register Staff & Generate Login ID
                </h2>
              </div>
              <p className="text-[11px] b360-muted leading-relaxed">
                Store Admin and Offline POS require a Login ID issued here so every bill records
                the exact staff member for settlement calculations.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  type="text"
                  placeholder="Full Name *"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                  className="col-span-2 px-3 py-2 rounded-lg border b360-border b360-bg"
                />
                <input
                  required
                  type="tel"
                  placeholder="Mobile Number *"
                  value={newStaff.mobile}
                  onChange={(e) => setNewStaff({ ...newStaff, mobile: e.target.value })}
                  className="px-3 py-2 rounded-lg border b360-border b360-bg font-mono"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  className="px-3 py-2 rounded-lg border b360-border b360-bg"
                />
                <input
                  type="text"
                  placeholder="Gov ID (Aadhaar / PAN)"
                  value={newStaff.govId}
                  onChange={(e) => setNewStaff({ ...newStaff, govId: e.target.value })}
                  className="px-3 py-2 rounded-lg border b360-border b360-bg font-mono"
                />
                <input
                  type="tel"
                  placeholder="Emergency Contact"
                  value={newStaff.emergencyContact}
                  onChange={(e) => setNewStaff({ ...newStaff, emergencyContact: e.target.value })}
                  className="px-3 py-2 rounded-lg border b360-border b360-bg font-mono"
                />
                <input
                  type="text"
                  placeholder="Residential Address"
                  value={newStaff.address}
                  onChange={(e) => setNewStaff({ ...newStaff, address: e.target.value })}
                  className="col-span-2 px-3 py-2 rounded-lg border b360-border b360-bg"
                />
                <select
                  value={newStaff.role}
                  onChange={(e) =>
                    setNewStaff({ ...newStaff, role: e.target.value as StaffMember['role'] })
                  }
                  className="px-3 py-2 rounded-lg border b360-border b360-bg"
                >
                  <option value="POS Cashier">POS Cashier</option>
                  <option value="Store Manager">Store Manager</option>
                  <option value="Inventory Lead">Inventory Lead</option>
                  <option value="Owner">Owner</option>
                </select>
                <select
                  value={newStaff.shift}
                  onChange={(e) =>
                    setNewStaff({ ...newStaff, shift: e.target.value as StaffMember['shift'] })
                  }
                  className="px-3 py-2 rounded-lg border b360-border b360-bg"
                >
                  <option value="Full Day">Full Day</option>
                  <option value="Morning (10 AM – 5 PM)">Morning (10–5)</option>
                  <option value="Evening (2 PM – 9 PM)">Evening (2–9)</option>
                </select>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Custom PIN (blank = auto)"
                  value={newStaff.customPasscode}
                  onChange={(e) => setNewStaff({ ...newStaff, customPasscode: e.target.value })}
                  className="col-span-2 px-3 py-2 rounded-lg border b360-border b360-bg font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
              >
                Register & Generate Login ID
              </button>

              {lastIssued && (
                <div className="p-3.5 rounded-lg border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Login ID Issued
                    </span>
                    <button
                      type="button"
                      onClick={() => copyCredentials(lastIssued)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium underline text-emerald-800 dark:text-emerald-300 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                  <div className="font-mono text-xs text-emerald-900 dark:text-emerald-200">
                    {lastIssued.name} · <strong>{lastIssued.loginId}</strong> · PIN:{' '}
                    <strong>{lastIssued.passcode}</strong>
                  </div>
                </div>
              )}
            </form>

            {/* Staff-Wise Billing Calculation & Directory */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-xl border b360-border b360-surface overflow-x-auto">
                <div className="px-5 py-3.5 border-b b360-border">
                  <h3 className="text-sm font-semibold b360-ink">
                    Staff-Wise POS Billing Tally
                  </h3>
                  <p className="text-[11px] b360-muted mt-0.5">
                    Automatic sales attribution per Staff Login ID for accurate daily closing.
                  </p>
                </div>
                <table className="w-full text-xs tabular-nums">
                  <thead>
                    <tr className="border-b b360-border b360-muted">
                      <th className="px-4 py-2.5 text-left font-medium">Staff / Login ID</th>
                      <th className="px-3 py-2.5 text-right font-medium">Bills</th>
                      <th className="px-3 py-2.5 text-right font-medium">Cash</th>
                      <th className="px-3 py-2.5 text-right font-medium">UPI / Card</th>
                      <th className="px-4 py-2.5 text-right font-medium">Total Billed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y b360-border">
                    {staffBillingSummary.map((row) => (
                      <tr key={row.member.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium b360-ink">{row.member.name}</div>
                          <div className="font-mono text-[10px] b360-muted">
                            {row.member.loginId} · {row.member.role}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono">
                          {row.billCount}
                          {row.pendingCount > 0 && (
                            <span className="text-amber-600"> (+{row.pendingCount})</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right b360-muted">
                          {formatINR(row.cashTotal)}
                        </td>
                        <td className="px-3 py-3 text-right b360-muted">
                          {formatINR(row.digitalTotal)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold b360-ink">
                          {formatINR(row.totalBilled)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border b360-border b360-surface overflow-x-auto">
                <div className="px-5 py-3.5 border-b b360-border text-sm font-semibold b360-ink">
                  Issued Staff Accounts & Full Details
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b b360-border b360-muted">
                      <th className="px-4 py-2.5 text-left font-medium">Employee</th>
                      <th className="px-3 py-2.5 text-left font-medium">Login ID / PIN</th>
                      <th className="px-3 py-2.5 text-left font-medium">KYC & Shift</th>
                      <th className="px-3 py-2.5 text-center font-medium">Access</th>
                      <th className="px-4 py-2.5 text-right font-medium">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y b360-border">
                    {staff.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium b360-ink">{s.name}</div>
                          <div className="text-[10px] b360-muted font-mono">{s.mobile}</div>
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px]">
                          <div className="font-semibold b360-primary-text">{s.loginId}</div>
                          <div className="b360-muted">PIN: {s.passcode}</div>
                        </td>
                        <td className="px-3 py-3 text-[11px] b360-muted">
                          <div>{s.govId}</div>
                          <div>{s.shift}</div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => updateStaffMember({ ...s, active: !s.active })}
                            className={`text-[11px] font-medium underline cursor-pointer ${
                              s.active
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-600'
                            }`}
                          >
                            {s.active ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => copyCredentials(s)}
                            className="inline-flex items-center gap-1 text-[11px] b360-ink hover:opacity-75 cursor-pointer"
                          >
                            {copiedId === s.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            Copy
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ALL ONLINE & OFFLINE ORDERS + EXCHANGE / REFUND DECISIONS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg b360-surface border b360-border text-xs">
              {(
                [
                  { id: 'all', label: `All (${orders.length})` },
                  { id: 'online', label: 'Online App Orders' },
                  { id: 'offline', label: 'Offline POS Bills' },
                  { id: 'pending-return', label: `Exchange / Refund (${pendingReturnsCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderFilter(f.id)}
                  className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap cursor-pointer ${
                    orderFilter === f.id ? 'b360-btn-primary' : 'b360-muted hover:b360-ink'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border b360-border b360-surface overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead>
                <tr className="border-b b360-border b360-muted">
                  <th className="px-4 py-3 text-left font-medium">Order / Source</th>
                  <th className="px-4 py-3 text-left font-medium">Customer</th>
                  <th className="px-4 py-3 text-left font-medium">Staff Billed By</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Exchange / Refund Decision</th>
                  <th className="px-4 py-3 text-right font-medium">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y b360-border">
                {filteredOrders.map((o) => {
                  const needsDecision =
                    o.status === 'Return Requested' || o.returnDecision === 'Pending Review';
                  return (
                    <tr key={o.id}>
                      <td className="px-4 py-3">
                        <div className="font-mono font-medium b360-ink">{o.id}</div>
                        <div className="text-[11px] b360-muted">
                          {o.channel === 'online' ? 'Customer Android App' : 'In-Store POS'}
                          {o.syncedFromOffline ? ' · Synced' : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium b360-ink">{o.customerName}</div>
                        <div className="font-mono text-[10px] b360-muted">{o.customerMobile}</div>
                      </td>
                      <td className="px-4 py-3">
                        {o.staffName ? (
                          <div>
                            <div className="b360-ink">{o.staffName}</div>
                            <div className="font-mono text-[10px] b360-muted">
                              {o.staffLoginId || 'POS'}
                            </div>
                          </div>
                        ) : (
                          <span className="b360-muted">Self Checkout</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">{formatINR(o.grandTotal)}</td>
                      <td className="px-4 py-3">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            updateOrderStatus(o.id, e.target.value as OrderStatus, undefined, 'Owner')
                          }
                          className="px-2 py-1 text-xs rounded-md border b360-border b360-bg"
                        >
                          {ORDER_STATUS_FLOW.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {needsDecision ? (
                          <div className="space-y-1.5">
                            {o.returnReason && (
                              <div className="text-[10px] b360-muted max-w-[210px] truncate" title={o.returnReason}>
                                “{o.returnReason}”
                              </div>
                            )}
                            <div className="flex flex-wrap gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  decideReturnOrExchange({
                                    orderId: o.id,
                                    decision: 'Exchange Approved',
                                    note: 'Approved for size/item exchange by Owner.',
                                    actor: 'Keerthana Siriyalu',
                                    role: 'Super Admin',
                                  })
                                }
                                className="px-2 py-1 rounded-sm b360-btn-primary text-[10px] font-medium cursor-pointer"
                              >
                                Exchange
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  decideReturnOrExchange({
                                    orderId: o.id,
                                    decision: 'Refund Approved',
                                    note: 'Full refund initiated & stock restocked.',
                                    actor: 'Keerthana Siriyalu',
                                    role: 'Super Admin',
                                  })
                                }
                                className="px-2 py-1 rounded-sm border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-medium cursor-pointer"
                              >
                                Refund
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  decideReturnOrExchange({
                                    orderId: o.id,
                                    decision: 'Rejected',
                                    note: 'Does not meet boutique return policy.',
                                    actor: 'Keerthana Siriyalu',
                                    role: 'Super Admin',
                                  })
                                }
                                className="px-2 py-1 rounded-sm border border-rose-500/40 text-rose-600 text-[10px] font-medium cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ) : o.returnDecision && o.returnDecision !== 'None' ? (
                          <div className="text-[11px]">
                            <div className="font-semibold b360-ink">{o.returnDecision}</div>
                            {o.resolvedBy && (
                              <div className="text-[10px] b360-muted">{o.resolvedBy}</div>
                            )}
                          </div>
                        ) : (
                          <span className="b360-muted">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(o)}
                          className="inline-flex items-center gap-1 b360-primary-text hover:underline cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. THEME STUDIO */}
      {tab === 'theme' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-sans text-sm font-semibold b360-ink">
                  App Theme Presets ({THEME_PRESETS.length})
                </h2>
                <span className="text-[11px] b360-muted">Silk &amp; Boutique Palettes</span>
              </div>
              <p className="text-xs b360-muted mt-0.5">
                Instantly updates the Customer Website, Customer App, Store Admin, and POS Billing.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 mt-4">
                {THEME_PRESETS.map((preset) => {
                  const active = theme.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyThemePreset(preset.id)}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2.5 ${
                        active
                          ? 'border-[var(--b360-primary)] b360-surface ring-1 ring-[var(--b360-primary)]'
                          : 'b360-border b360-bg hover:b360-surface'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex -space-x-1.5 shrink-0">
                          <span
                            className="w-5 h-5 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.primary }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.secondary }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-black/15"
                            style={{
                              backgroundColor: preset.defaultDark ? '#141416' : preset.background,
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold b360-ink truncate">
                            {preset.name}
                          </div>
                          <div className="text-[10px] b360-muted font-mono flex items-center gap-1.5">
                            <span>
                              {preset.id === 'pink-white'
                                ? 'Default'
                                : preset.defaultDark
                                  ? `${preset.primary} · Dark`
                                  : preset.primary}
                            </span>
                          </div>
                        </div>
                      </div>
                      {active && <Check className="w-3.5 h-3.5 b360-primary-text shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-lg border b360-border b360-surface space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold b360-ink">Custom Palette &amp; Mode</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleDarkMode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border b360-border b360-bg text-xs font-medium b360-ink cursor-pointer"
                  >
                    {theme.mode === 'dark' ? (
                      <>
                        <Sun className="w-3.5 h-3.5" /> Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" /> Dark Mode
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetTheme}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border b360-border text-xs b360-muted hover:b360-ink cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {(
                  [
                    { key: 'primary', label: 'Primary' },
                    { key: 'secondary', label: 'Secondary' },
                    { key: 'background', label: 'Canvas' },
                    { key: 'surface', label: 'Card Surface' },
                    { key: 'border', label: 'Border' },
                    { key: 'button', label: 'Button Fill' },
                    { key: 'buttonText', label: 'Button Text' },
                  ] as const
                ).map((field) => (
                  <label key={field.key} className="space-y-1 block">
                    <span className="b360-muted block">{field.label}</span>
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border b360-border b360-bg">
                      <input
                        type="color"
                        value={theme[field.key]}
                        onChange={(e) =>
                          setTheme({
                            ...theme,
                            presetId: 'custom',
                            [field.key]: e.target.value,
                          })
                        }
                        className="w-5 h-5 rounded-sm border-0 bg-transparent cursor-pointer"
                      />
                      <span className="font-mono text-[10px] b360-ink uppercase">
                        {theme[field.key]}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-xs">
                {(
                  [
                    { id: 'playfair-jakarta', title: 'Playfair + Jakarta' },
                    { id: 'cormorant-dm', title: 'Cormorant + DM' },
                    { id: 'jakarta-dm', title: 'Jakarta + DM' },
                  ] as Array<{ id: ThemeConfig['fontPairing']; title: string }>
                ).map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setTheme({ ...theme, fontPairing: fp.id })}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer ${
                      theme.fontPairing === fp.id
                        ? 'border-[var(--b360-primary)] b360-bg font-medium'
                        : 'b360-border b360-muted'
                    }`}
                  >
                    {fp.title}
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => notify('Theme saved & synced to Customer Android App')}
                  className="px-4 py-2 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
                >
                  Save Active Theme
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 p-5 rounded-xl border b360-border b360-surface space-y-4">
            <div className="text-xs b360-muted">
              Live Mobile Preview · {theme.mode === 'dark' ? 'Dark' : 'Light'} Mode
            </div>
            <div className="max-w-[260px] mx-auto rounded-[28px] bg-zinc-900 p-2 shadow-lg">
              <div className="rounded-[22px] b360-bg p-4 space-y-3 border border-black/20">
                <div className="flex items-center justify-between text-xs pb-2 border-b b360-border">
                  <span className="font-display font-semibold b360-ink">{boutiqueInfo.name}</span>
                  <span className="b360-primary-text font-medium">Bag (2)</span>
                </div>
                <div>
                  <div className="text-[10px] b360-muted">பட்டுச் சேலை · புதியது</div>
                  <div className="font-display text-base font-semibold b360-ink">
                    Gulab Banarasi Saree
                  </div>
                  <div className="text-xs font-semibold tabular-nums mt-0.5">₹18,900</div>
                </div>
                <div className="py-2 text-center rounded-md b360-btn-primary text-[11px] font-medium">
                  Add to Bag
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. STORE DETAILS */}
      {tab === 'store' && (
        <form
          onSubmit={handleSaveStore}
          className="max-w-2xl p-6 rounded-xl border b360-border b360-surface space-y-4 text-xs"
        >
          <h2 className="font-sans text-sm font-semibold b360-ink pb-2 border-b b360-border">
            Boutique Profile & Invoice Header
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 block">
              <span className="b360-muted">Boutique Name</span>
              <input
                type="text"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border b360-border b360-bg"
              />
            </label>
            <label className="space-y-1 block">
              <span className="b360-muted">GSTIN</span>
              <input
                type="text"
                value={storeForm.gstin}
                onChange={(e) => setStoreForm({ ...storeForm, gstin: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border b360-border b360-bg font-mono"
              />
            </label>
            <label className="sm:col-span-2 space-y-1 block">
              <span className="b360-muted">Store Address</span>
              <input
                type="text"
                value={storeForm.address}
                onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border b360-border b360-bg"
              />
            </label>
            <label className="space-y-1 block">
              <span className="b360-muted">Phone</span>
              <input
                type="text"
                value={storeForm.phone}
                onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border b360-border b360-bg"
              />
            </label>
            <label className="space-y-1 block">
              <span className="b360-muted">Opening Hours</span>
              <input
                type="text"
                value={storeForm.openingHours}
                onChange={(e) => setStoreForm({ ...storeForm, openingHours: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border b360-border b360-bg"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
            >
              Save Store Details
            </button>
          </div>
        </form>
      )}

      {/* 5. AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="rounded-xl border b360-border b360-surface overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b b360-border b360-muted">
                <th className="px-4 py-3 text-left font-medium">Timestamp</th>
                <th className="px-4 py-3 text-left font-medium">Actor</th>
                <th className="px-4 py-3 text-left font-medium">Module</th>
                <th className="px-4 py-3 text-left font-medium">Action</th>
                <th className="px-4 py-3 text-left font-medium">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y b360-border">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 b360-muted whitespace-nowrap font-mono text-[11px]">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="font-medium b360-ink">{log.actor}</span>
                    <span className="b360-muted"> · {log.role}</span>
                  </td>
                  <td className="px-4 py-2.5 b360-muted">{log.module}</td>
                  <td className="px-4 py-2.5 font-medium b360-ink">{log.action}</td>
                  <td className="px-4 py-2.5 b360-muted">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. BACKUPS & SCHEMA */}
      {tab === 'backups' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl border b360-border b360-surface space-y-3">
            <h2 className="font-sans text-sm font-semibold b360-ink">
              Central Collections ({DATABASE_COLLECTIONS.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 font-mono text-xs">
              {DATABASE_COLLECTIONS.map((col) => (
                <div key={col} className="truncate py-1 border-b b360-border">
                  {col}
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl border b360-border b360-surface space-y-4">
            <h2 className="font-sans text-sm font-semibold b360-ink">
              Sync Logs ({syncLogs.length}) & Backup
            </h2>
            <div className="space-y-2 text-xs">
              {syncLogs.slice(0, 4).map((l) => (
                <div key={l.id} className="p-2.5 rounded-md b360-bg border b360-border">
                  <div className="font-mono text-[10px] b360-muted">{l.timestamp}</div>
                  <div className="b360-ink mt-0.5">{l.summary}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={exportBackupJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Full JSON Snapshot
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

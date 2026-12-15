import React, { useMemo, useState } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { STARTING_CREDITS } from '../data/seedData';
import { formatDateTime } from '../utils/timeUtils';

export default function WalletView({ member, balance, ledger }) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const totalEarned = ledger
    .filter((tx) => tx.type === 'Earning')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSpentNet = ledger
    .filter((tx) => tx.type === 'Booking' || tx.type === 'Refund')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const ledgerSum = ledger.reduce((sum, tx) => sum + tx.amount, 0);
  const reconciled = STARTING_CREDITS + ledgerSum === balance;

  const filteredLedger = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ledger.filter((tx) => {
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      const matchesSearch =
        !q ||
        tx.description.toLowerCase().includes(q) ||
        (tx.bookingId || '').toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [ledger, typeFilter, searchTerm]);

  const handleExportCsv = () => {
    const headers = ['Transaction ID', 'Date', 'Type', 'Booking ID', 'Description', 'Amount'];
    const rows = ledger.map((tx) => [
      tx.id,
      new Date(tx.date).toISOString(),
      tx.type,
      tx.bookingId || '',
      `"${tx.description.replace(/"/g, '""')}"`,
      tx.amount,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `skillswap_ledger_${member.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">
            <span>Current Balance</span>
            <Wallet size={16} color="var(--primary)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {balance} Credits
          </div>
          <div className="stat-hint">
            Starting {STARTING_CREDITS} + Net Ledger ({ledgerSum >= 0 ? `+${ledgerSum}` : ledgerSum})
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Credits Earned Teaching</span>
            <ArrowDownLeft size={16} color="var(--success)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            +{totalEarned} Credits
          </div>
          <div className="stat-hint">Credited after mentor session completion</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Net Learning Spend</span>
            <ArrowUpRight size={16} color="var(--secondary)" />
          </div>
          <div className="stat-value">{totalSpentNet} Credits</div>
          <div className="stat-hint">Bookings minus cancellation refunds</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Ledger Integrity Audit</span>
            <ShieldCheck size={16} color="var(--success)" />
          </div>
          <div className="stat-value" style={{ fontSize: 18, paddingTop: 6 }}>
            {reconciled ? '100% Reconciled' : 'Mismatch'}
          </div>
          <div className="stat-hint">{ledger.length} total ledger entries</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Transaction Ledger — {member.name}</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Filter by transaction type or search by Booking ID / skill name
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCsv}
            disabled={ledger.length === 0}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
            flexWrap: 'wrap',
          }}
        >
          <div className="filter-pills">
            {['All', 'Booking', 'Refund', 'Earning'].map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${typeFilter === type ? 'active' : ''}`}
                onClick={() => setTypeFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="search-wrap" style={{ minWidth: 250 }}>
            <Search size={15} />
            <input
              type="text"
              className="control"
              placeholder="Search ledger or Booking ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Session / Booking ID</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Credits</th>
              </tr>
            </thead>
            <tbody>
              {typeFilter === 'All' && !searchTerm && (
                <tr>
                  <td>Initial Grant</td>
                  <td>
                    <span className="badge badge-level">Starting Grant</span>
                  </td>
                  <td>—</td>
                  <td>New member welcome allocation</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>
                    +{STARTING_CREDITS}
                  </td>
                </tr>
              )}

              {filteredLedger.map((tx) => {
                const badgeClass =
                  tx.type === 'Earning'
                    ? 'badge-success'
                    : tx.type === 'Refund'
                    ? 'badge-warning'
                    : 'badge-cat';

                return (
                  <tr key={tx.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(tx.date)}</td>
                    <td>
                      <span className={`badge ${badgeClass}`}>{tx.type}</span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                      {tx.bookingId || '—'}
                    </td>
                    <td>{tx.description}</td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: 700,
                        color: tx.amount >= 0 ? 'var(--success)' : 'var(--danger)',
                      }}
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { FiSearch, FiCheck, FiX, FiTrash2, FiChevronDown, FiChevronUp, FiRefreshCw } from 'react-icons/fi';
import { fetchAllVendorsAdmin, updateVendorStatus, deleteVendorAdmin } from '../../store/slices/vendorSlice';

const TopBar = styled.div`display: flex; align-items: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;`;
const SearchBox = styled.div`display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #E8E8E8; border-radius: 8px; padding: 8px 14px; flex: 1; max-width: 320px;`;
const SearchInput = styled.input`border: none; outline: none; font-size: 14px; width: 100%; background: transparent;`;
const Tabs = styled.div`display: flex; gap: 8px; flex-wrap: wrap;`;
const Tab = styled.button`padding: 8px 18px; border-radius: 20px; border: 1px solid ${p => p.active ? '#76C326' : '#E8E8E8'}; background: ${p => p.active ? '#76C326' : '#fff'}; color: ${p => p.active ? '#fff' : 'var(--sub-text)'}; font-size: 13px; font-weight: ${p => p.active ? '600' : '400'}; cursor: pointer;`;

const Table = styled.table`width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06);`;
const Th = styled.th`padding: 14px 16px; text-align: left; font-size: 12px; font-weight: 600; color: var(--sub-text); text-transform: uppercase; border-bottom: 1px solid #F0F0F0;`;
const Td = styled.td`padding: 14px 16px; font-size: 14px; color: var(--text); border-bottom: 1px solid #F9F9F9; vertical-align: top;`;

const StatusBadge = styled.span`
  padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;
  ${p => {
    const m = { approved: ['#76C326','rgba(118,195,38,0.12)'], pending: ['#F7A655','rgba(247,166,85,0.12)'], suspended: ['#FF5E7E','rgba(255,94,126,0.12)'], rejected: ['#FF5E7E','rgba(255,94,126,0.12)'] };
    const [c, bg] = m[p.status] || ['#888','#F5F5F5'];
    return `color:${c}; background:${bg};`;
  }}
`;

const ActionBtn = styled.button`
  display: inline-flex; align-items: center; gap: 4px; padding: 6px 12px; border-radius: 6px; border: 1px solid;
  font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.15s;
  ${p => p.approve && `border-color: #76C326; color: #76C326; background: rgba(118,195,38,0.06); &:hover{ background: #76C326; color: #fff; }`}
  ${p => p.suspend && `border-color: #F7A655; color: #F7A655; background: rgba(247,166,85,0.06); &:hover{ background: #F7A655; color: #fff; }`}
  ${p => p.reject && `border-color: #FF5E7E; color: #FF5E7E; background: rgba(255,94,126,0.06); &:hover{ background: #FF5E7E; color: #fff; }`}
  ${p => p.delete && `border-color: #ccc; color: #ccc; background: #fff; &:hover{ border-color: #FF5E7E; color: #FF5E7E; }`}
`;

const ActionsGroup = styled.div`display: flex; gap: 6px; flex-wrap: wrap;`;
const ExpandRow = styled.tr`background: #FAFAFA;`;
const ExpandTd = styled.td`padding: 20px 16px; border-bottom: 1px solid #F0F0F0;`;
const EmptyState = styled.div`text-align: center; padding: 60px; color: var(--sub-text);`;
const RefreshBtn = styled.button`display: flex; align-items: center; gap: 6px; padding: 8px 14px; background: #fff; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 13px; cursor: pointer; color: var(--sub-text); margin-left: auto; &:hover { border-color: #76C326; color: #76C326; }`;

const STATUSES = ['all', 'pending', 'approved', 'suspended', 'rejected'];

const VendorsPage = () => {
  const dispatch = useDispatch();
  const { adminVendors, loading } = useSelector(s => s.vendors);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);

  const load = (status) => dispatch(fetchAllVendorsAdmin(status !== 'all' ? { status } : {}));
  useEffect(() => { load(activeTab); }, [activeTab]);

  const filtered = adminVendors.filter(v =>
    v.shopName?.toLowerCase().includes(search.toLowerCase()) ||
    v.owner?.name?.toLowerCase().includes(search.toLowerCase()) ||
    v.owner?.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatus = async (id, status) => {
    if (status === 'rejected') {
      const reason = window.prompt('Rejection reason (optional):') || '';
      await dispatch(updateVendorStatus({ id, status, rejectionReason: reason }));
    } else {
      await dispatch(updateVendorStatus({ id, status }));
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete vendor "${name}"? This cannot be undone.`)) {
      await dispatch(deleteVendorAdmin(id));
    }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-SN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div>
      <TopBar>
        <SearchBox>
          <FiSearch style={{ color: 'var(--sub-text)' }} />
          <SearchInput placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} />
        </SearchBox>
        <Tabs>
          {STATUSES.map(s => (
            <Tab key={s} active={activeTab === s} onClick={() => setActiveTab(s)}>
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </Tab>
          ))}
        </Tabs>
        <RefreshBtn onClick={() => load(activeTab)}><FiRefreshCw size={13} /> Refresh</RefreshBtn>
      </TopBar>

      {filtered.length === 0 ? (
        <EmptyState><p>{loading ? 'Loading...' : 'No vendors found.'}</p></EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Shop</Th><Th>Owner</Th><Th>Categories</Th><Th>Applied</Th><Th>Status</Th><Th>Actions</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(v => {
              const isOpen = expanded === v._id;
              return (
                <React.Fragment key={v._id}>
                  <tr>
                    <Td>
                      <strong>{v.shopName}</strong>
                      {v.location?.city && <div style={{ fontSize: 12, color: 'var(--sub-text)' }}>{v.location.city}</div>}
                    </Td>
                    <Td>
                      <div>{v.owner?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--sub-text)' }}>{v.owner?.email}</div>
                      <div style={{ fontSize: 12, color: 'var(--sub-text)' }}>{v.owner?.phone}</div>
                    </Td>
                    <Td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {(v.categories || []).map(c => (
                          <span key={c} style={{ padding: '2px 8px', background: 'rgba(118,195,38,0.1)', color: '#76C326', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>{c}</span>
                        ))}
                      </div>
                    </Td>
                    <Td>{fmtDate(v.createdAt)}</Td>
                    <Td><StatusBadge status={v.status}>{v.status}</StatusBadge></Td>
                    <Td>
                      <ActionsGroup>
                        {v.status !== 'approved' && (
                          <ActionBtn approve onClick={() => handleStatus(v._id, 'approved')}><FiCheck />Approve</ActionBtn>
                        )}
                        {v.status === 'approved' && (
                          <ActionBtn suspend onClick={() => handleStatus(v._id, 'suspended')}>Suspend</ActionBtn>
                        )}
                        {v.status !== 'rejected' && v.status !== 'approved' && (
                          <ActionBtn reject onClick={() => handleStatus(v._id, 'rejected')}><FiX />Reject</ActionBtn>
                        )}
                        <ActionBtn delete onClick={() => handleDelete(v._id, v.shopName)}><FiTrash2 /></ActionBtn>
                      </ActionsGroup>
                    </Td>
                    <Td>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--sub-text)' }} onClick={() => setExpanded(isOpen ? null : v._id)}>
                        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
                      </button>
                    </Td>
                  </tr>
                  {isOpen && (
                    <ExpandRow>
                      <ExpandTd colSpan={7}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, fontSize: 13 }}>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--sub-text)', marginBottom: 8, textTransform: 'uppercase', fontSize: 11, letterSpacing: 0.5 }}>Shop Details</div>
                            <p style={{ margin: '0 0 4px' }}><strong>Description:</strong> {v.description || '—'}</p>
                            <p style={{ margin: 0 }}><strong>Slug:</strong> {v.slug || '—'}</p>
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--sub-text)', marginBottom: 8, textTransform: 'uppercase', fontSize: 11, letterSpacing: 0.5 }}>Location</div>
                            <p style={{ margin: '0 0 4px' }}>{v.location?.address || '—'}</p>
                            <p style={{ margin: 0 }}>{v.location?.city}, {v.location?.country}</p>
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--sub-text)', marginBottom: 8, textTransform: 'uppercase', fontSize: 11, letterSpacing: 0.5 }}>Contact</div>
                            <p style={{ margin: '0 0 4px' }}>{v.contact?.phone || '—'}</p>
                            <p style={{ margin: '0 0 4px' }}>{v.contact?.email || '—'}</p>
                            {v.rejectionReason && <p style={{ margin: '8px 0 0', color: '#FF5E7E' }}><strong>Rejection reason:</strong> {v.rejectionReason}</p>}
                          </div>
                        </div>
                      </ExpandTd>
                    </ExpandRow>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </Table>
      )}
    </div>
  );
};

export default VendorsPage;

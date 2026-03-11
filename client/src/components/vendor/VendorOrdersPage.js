import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { FiChevronDown, FiChevronUp, FiRefreshCw } from 'react-icons/fi';
import { fetchMyVendorOrders } from '../../store/slices/vendorSlice';
import { updateOrderStatus } from '../../store/slices/orderSlice';

const Tabs = styled.div`display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;`;
const Tab = styled.button`padding: 8px 18px; border-radius: 20px; border: 1px solid ${p => p.active ? '#76C326' : '#E8E8E8'}; background: ${p => p.active ? '#76C326' : '#fff'}; color: ${p => p.active ? '#fff' : 'var(--sub-text)'}; font-size: 13px; font-weight: ${p => p.active ? '600' : '400'}; cursor: pointer;`;

const Table = styled.table`width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06);`;
const Th = styled.th`padding: 14px 16px; text-align: left; font-size: 12px; font-weight: 600; color: var(--sub-text); text-transform: uppercase; border-bottom: 1px solid #F0F0F0;`;
const Td = styled.td`padding: 14px 16px; font-size: 14px; color: var(--text); border-bottom: 1px solid #F9F9F9; vertical-align: top;`;

const StatusBadge = styled.span`
  padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; white-space: nowrap;
  ${p => {
    const map = { pending: ['#F7A655','rgba(247,166,85,0.12)'], confirmed: ['#64CFF6','rgba(100,207,246,0.12)'], processing: ['#A97CFF','rgba(169,124,255,0.12)'], shipped: ['#FFD93D','rgba(255,217,61,0.12)'], delivered: ['#76C326','rgba(118,195,38,0.12)'], cancelled: ['#FF5E7E','rgba(255,94,126,0.12)'] };
    const [c, bg] = map[p.status] || ['#888','#F5F5F5'];
    return `color: ${c}; background: ${bg};`;
  }}
`;

const ExpandRow = styled.tr`background: #FAFAFA;`;
const ExpandTd = styled.td`padding: 16px; border-bottom: 1px solid #F0F0F0;`;
const ItemList = styled.div`display: flex; flex-direction: column; gap: 8px;`;
const ItemRow = styled.div`display: flex; justify-content: space-between; font-size: 13px; color: var(--text);`;

const StatusSelect = styled.select`padding: 6px 10px; border: 1px solid #E8E8E8; border-radius: 6px; font-size: 13px; background: #fff; cursor: pointer; outline: none;`;
const RefreshBtn = styled.button`display: flex; align-items: center; gap: 6px; padding: 8px 16px; background: #fff; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 13px; cursor: pointer; color: var(--sub-text); &:hover { border-color: #76C326; color: #76C326; }`;
const TopBar = styled.div`display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;`;
const EmptyState = styled.div`text-align: center; padding: 60px; color: var(--sub-text);`;

const STATUSES = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const VendorOrdersPage = () => {
  const dispatch = useDispatch();
  const { myOrders, loading } = useSelector(s => s.vendors);
  const [activeTab, setActiveTab] = useState('all');
  const [expanded, setExpanded] = useState(null);

  const load = (status) => dispatch(fetchMyVendorOrders(status !== 'all' ? { status } : {}));

  useEffect(() => { load(activeTab); }, [activeTab]);

  const handleStatusChange = async (orderId, newStatus) => {
    await dispatch(updateOrderStatus({ id: orderId, status: newStatus, note: `Updated by vendor` }));
    load(activeTab);
  };

  const fmt = (n) => Math.round(n).toLocaleString('fr-SN');
  const fmtDate = (d) => new Date(d).toLocaleDateString('fr-SN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div>
      <TopBar>
        <Tabs>
          {STATUSES.map(s => (
            <Tab key={s} active={activeTab === s} onClick={() => setActiveTab(s)}>
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </Tab>
          ))}
        </Tabs>
        <RefreshBtn onClick={() => load(activeTab)}><FiRefreshCw size={14} /> Refresh</RefreshBtn>
      </TopBar>

      {myOrders.length === 0 ? (
        <EmptyState><p>{loading ? 'Loading orders...' : 'No orders found.'}</p></EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Order #</Th><Th>Customer</Th><Th>Date</Th><Th>Total</Th><Th>Status</Th><Th>Action</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {myOrders.map(order => {
              const isOpen = expanded === order._id;
              return (
                <React.Fragment key={order._id}>
                  <tr>
                    <Td><strong>{order.orderNumber}</strong></Td>
                    <Td>
                      <div>{order.customer?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--sub-text)' }}>{order.customer?.phone}</div>
                    </Td>
                    <Td>{fmtDate(order.createdAt)}</Td>
                    <Td><strong>{fmt(order.total)} FCFA</strong></Td>
                    <Td><StatusBadge status={order.status}>{order.status}</StatusBadge></Td>
                    <Td>
                      {['pending', 'confirmed'].includes(order.status) && (
                        <StatusSelect value={order.status} onChange={e => handleStatusChange(order._id, e.target.value)}>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                        </StatusSelect>
                      )}
                    </Td>
                    <Td>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--sub-text)' }} onClick={() => setExpanded(isOpen ? null : order._id)}>
                        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
                      </button>
                    </Td>
                  </tr>
                  {isOpen && (
                    <ExpandRow>
                      <ExpandTd colSpan={7}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--sub-text)' }}>ORDER ITEMS</div>
                            <ItemList>
                              {order.items.map((item, i) => (
                                <ItemRow key={i}>
                                  <span>{item.name} × {item.quantity} {item.unit}</span>
                                  <strong>{fmt(item.total)} FCFA</strong>
                                </ItemRow>
                              ))}
                            </ItemList>
                          </div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--sub-text)' }}>DELIVERY ADDRESS</div>
                            <div style={{ fontSize: 13, lineHeight: 1.8 }}>
                              {order.shippingAddress?.street}, {order.shippingAddress?.city}<br />
                              {order.shippingAddress?.phone}
                            </div>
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

export default VendorOrdersPage;

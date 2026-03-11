import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { FiPackage, FiShoppingCart, FiDollarSign, FiAlertTriangle, FiClock, FiTrendingUp } from 'react-icons/fi';
import { fetchMyVendorDashboard } from '../../store/slices/vendorSlice';

const Grid = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 32px;`;

const Card = styled.div`
  background: #fff; border-radius: 12px; padding: 24px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06); border: 1px solid #F0F0F0;
  display: flex; align-items: center; gap: 16px;
`;

const IconBox = styled.div`
  width: 52px; height: 52px; border-radius: 12px;
  background: ${props => props.bg || 'rgba(118,195,38,0.12)'};
  display: flex; align-items: center; justify-content: center;
  color: ${props => props.color || '#76C326'}; font-size: 22px; flex-shrink: 0;
`;

const CardInfo = styled.div`
  h3 { font-size: 26px; font-weight: 700; margin: 0; color: var(--text); }
  p { font-size: 13px; color: var(--sub-text); margin: 4px 0 0; }
`;

const StatusGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-top: 24px;
`;

const StatusCard = styled.div`
  background: #fff; border-radius: 10px; padding: 16px; text-align: center;
  border: 1px solid #F0F0F0; box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  h4 { font-size: 22px; font-weight: 700; color: ${props => props.color || 'var(--text)'}; margin: 0; }
  p { font-size: 12px; color: var(--sub-text); margin: 6px 0 0; text-transform: capitalize; }
`;

const SectionTitle = styled.h2`font-size: 18px; font-weight: 700; color: var(--text); margin: 0 0 16px;`;

const VendorDashboard = () => {
  const dispatch = useDispatch();
  const { myDashboard, loading } = useSelector(s => s.vendors);

  useEffect(() => { dispatch(fetchMyVendorDashboard()); }, [dispatch]);

  if (loading && !myDashboard) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--sub-text)' }}>Loading...</div>;

  const d = myDashboard || {};

  const statusColors = { pending: '#F7A655', confirmed: '#64CFF6', processing: '#A97CFF', shipped: '#FFD93D', delivered: '#76C326', cancelled: '#FF5E7E' };

  return (
    <div>
      <Grid>
        <Card>
          <IconBox bg="rgba(118,195,38,0.12)" color="#76C326"><FiPackage /></IconBox>
          <CardInfo>
            <h3>{d.totalProducts ?? 0}</h3>
            <p>Total Products ({d.activeProducts ?? 0} active)</p>
          </CardInfo>
        </Card>
        <Card>
          <IconBox bg="rgba(100,207,246,0.12)" color="#64CFF6"><FiShoppingCart /></IconBox>
          <CardInfo>
            <h3>{d.totalOrders ?? 0}</h3>
            <p>Total Orders</p>
          </CardInfo>
        </Card>
        <Card>
          <IconBox bg="rgba(247,166,85,0.12)" color="#F7A655"><FiClock /></IconBox>
          <CardInfo>
            <h3>{d.pendingOrders ?? 0}</h3>
            <p>Pending Orders</p>
          </CardInfo>
        </Card>
        <Card>
          <IconBox bg="rgba(169,124,255,0.12)" color="#A97CFF"><FiDollarSign /></IconBox>
          <CardInfo>
            <h3>{Math.round(d.totalRevenue ?? 0).toLocaleString('fr-SN')}</h3>
            <p>Total Revenue (FCFA)</p>
          </CardInfo>
        </Card>
        {(d.lowStockProducts ?? 0) > 0 && (
          <Card>
            <IconBox bg="rgba(255,94,126,0.12)" color="#FF5E7E"><FiAlertTriangle /></IconBox>
            <CardInfo>
              <h3>{d.lowStockProducts}</h3>
              <p>Low Stock Products</p>
            </CardInfo>
          </Card>
        )}
      </Grid>

      {d.statusCounts && Object.keys(d.statusCounts).length > 0 && (
        <div>
          <SectionTitle>Orders by Status</SectionTitle>
          <StatusGrid>
            {Object.entries(d.statusCounts).map(([status, count]) => (
              <StatusCard key={status} color={statusColors[status]}>
                <h4>{count}</h4>
                <p>{status}</p>
              </StatusCard>
            ))}
          </StatusGrid>
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;

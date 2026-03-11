import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import {
  FiHome, FiPackage, FiShoppingCart, FiUser,
  FiMenu, FiX, FiLogOut, FiSettings
} from 'react-icons/fi';
import { logout } from '../../store/slices/authSlice';
import logo from '../../assets/logo.jpg';

const LayoutContainer = styled.div`display: flex; min-height: 100vh; background: var(--background);`;

const Sidebar = styled.div`
  width: 260px; background: #111800;
  position: fixed; left: 0; top: 0; height: 100vh; z-index: 1000;
  transition: transform var(--transition-normal); display: flex; flex-direction: column;
  @media (max-width: 768px) { transform: translateX(${props => props.isOpen ? '0' : '-100%'}); }
`;

const SidebarHeader = styled.div`
  padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
  display: flex; align-items: center; gap: 12px;
  img { width: 48px; height: 48px; object-fit: contain; border-radius: 8px; }
  h2 { color: #76C326; font-size: 16px; font-weight: 700; margin: 0; }
  p { color: rgba(255,255,255,0.4); font-size: 10px; margin: 2px 0 0; text-transform: uppercase; letter-spacing: 1px; }
`;

const NavMenu = styled.nav`padding: 16px 0; flex: 1;`;

const NavLink = styled.button`
  width: 100%; display: flex; align-items: center; gap: 12px;
  padding: 12px 20px; margin: 2px 12px; width: calc(100% - 24px);
  background: ${props => props.active ? 'rgba(118,195,38,0.15)' : 'transparent'};
  color: ${props => props.active ? '#76C326' : 'rgba(255,255,255,0.65)'};
  border: none; border-radius: 8px; font-size: 14px; font-weight: ${props => props.active ? '600' : '400'};
  cursor: pointer; transition: all 0.2s; text-align: left;
  border-left: 3px solid ${props => props.active ? '#76C326' : 'transparent'};
  &:hover { background: rgba(118,195,38,0.1); color: #76C326; }
  svg { font-size: 18px; flex-shrink: 0; }
`;

const UserSection = styled.div`
  padding: 16px; border-top: 1px solid rgba(255,255,255,0.08);
`;

const UserInfo = styled.div`
  display: flex; align-items: center; gap: 10px; margin-bottom: 12px;
  .avatar { width: 36px; height: 36px; background: #76C326; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #111800; font-weight: 700; font-size: 14px; }
  .info h4 { font-size: 13px; font-weight: 600; margin: 0; color: #fff; }
  .info p { font-size: 11px; color: rgba(255,255,255,0.4); margin: 0; }
`;

const LogoutBtn = styled.button`
  width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 10px; background: rgba(255,94,126,0.12); color: #FF5E7E;
  border: 1px solid rgba(255,94,126,0.2); border-radius: 8px;
  font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s;
  &:hover { background: #FF5E7E; color: #fff; }
`;

const MainContent = styled.main`
  flex: 1; margin-left: 260px;
  @media (max-width: 768px) { margin-left: 0; }
`;

const Header = styled.header`
  background: #fff; padding: 16px 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100;
`;

const PageTitle = styled.h1`font-size: 22px; font-weight: 700; color: var(--text); margin: 0;`;

const MobileBtn = styled.button`
  display: none; background: none; border: none; font-size: 22px; color: var(--text); cursor: pointer;
  @media (max-width: 768px) { display: block; }
`;

const Content = styled.div`padding: 24px;`;

const Overlay = styled.div`
  position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999;
  display: ${props => props.isOpen ? 'block' : 'none'};
  @media (min-width: 769px) { display: none; }
`;

const StatusPill = styled.span`
  font-size: 11px; padding: 3px 10px; border-radius: 20px; font-weight: 600;
  background: rgba(118,195,38,0.12); color: #76C326; border: 1px solid rgba(118,195,38,0.3);
`;

const navItems = [
  { path: '/vendor/dashboard', label: 'Dashboard', icon: FiHome },
  { path: '/vendor/products', label: 'My Products', icon: FiPackage },
  { path: '/vendor/orders', label: 'My Orders', icon: FiShoppingCart },
  { path: '/vendor/profile', label: 'Shop Profile', icon: FiSettings },
];

const VendorLayout = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { myProfile } = useSelector(s => s.vendors);

  const pageTitle = navItems.find(n => n.path === location.pathname)?.label || 'Vendor Dashboard';
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'V';

  return (
    <LayoutContainer>
      <Overlay isOpen={open} onClick={() => setOpen(false)} />
      <Sidebar isOpen={open}>
        <SidebarHeader>
          <img src={logo} alt="Torodo Marketplace" />
          <div>
            <h2>{myProfile?.shopName || 'My Shop'}</h2>
            <p>Vendor Dashboard</p>
          </div>
        </SidebarHeader>
        <NavMenu>
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} active={location.pathname === path}
              onClick={() => { navigate(path); setOpen(false); }}>
              <Icon />{label}
            </NavLink>
          ))}
        </NavMenu>
        <UserSection>
          <UserInfo>
            <div className="avatar">{initials}</div>
            <div className="info">
              <h4>{user?.name}</h4>
              <p>{user?.email}</p>
            </div>
          </UserInfo>
          <LogoutBtn onClick={() => dispatch(logout())}><FiLogOut /> Logout</LogoutBtn>
        </UserSection>
      </Sidebar>
      <MainContent>
        <Header>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MobileBtn onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</MobileBtn>
            <PageTitle>{pageTitle}</PageTitle>
          </div>
          <StatusPill>Vendor</StatusPill>
        </Header>
        <Content><Outlet /></Content>
      </MainContent>
    </LayoutContainer>
  );
};

export default VendorLayout;

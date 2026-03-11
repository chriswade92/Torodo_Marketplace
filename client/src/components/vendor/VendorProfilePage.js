import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { FiSave, FiStore, FiMapPin, FiPhone, FiMail, FiCreditCard } from 'react-icons/fi';
import { fetchMyVendorProfile, updateMyVendorProfile, clearVendorSuccess } from '../../store/slices/vendorSlice';

const Card = styled.div`background: #fff; border-radius: 12px; padding: 28px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); margin-bottom: 24px;`;
const CardTitle = styled.h3`font-size: 16px; font-weight: 700; color: var(--text); margin: 0 0 20px; display: flex; align-items: center; gap: 10px; svg { color: #76C326; }`;
const FormGrid = styled.div`display: grid; grid-template-columns: 1fr 1fr; gap: 16px; @media(max-width:600px){ grid-template-columns: 1fr; }`;
const FormGroup = styled.div`display: flex; flex-direction: column; gap: 6px; ${p => p.full && 'grid-column: 1/-1;'}`;
const Label = styled.label`font-size: 13px; font-weight: 600; color: var(--text);`;
const Input = styled.input`padding: 10px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; &:focus { border-color: #76C326; }`;
const Textarea = styled.textarea`padding: 10px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; resize: vertical; min-height: 90px; &:focus { border-color: #76C326; }`;
const SaveBtn = styled.button`display: flex; align-items: center; gap: 8px; padding: 11px 24px; background: #76C326; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; margin-top: 8px; &:hover { background: #5fa31f; } &:disabled { opacity: 0.6; cursor: not-allowed; }`;
const CheckboxGroup = styled.div`display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px;`;
const CheckLabel = styled.label`display: flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid #E8E8E8; border-radius: 20px; font-size: 13px; cursor: pointer; background: ${p => p.checked ? 'rgba(118,195,38,0.1)' : '#fff'}; color: ${p => p.checked ? '#76C326' : 'var(--sub-text)'}; border-color: ${p => p.checked ? '#76C326' : '#E8E8E8'};`;
const Success = styled.div`background: rgba(118,195,38,0.12); color: #5fa31f; border: 1px solid rgba(118,195,38,0.3); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; font-size: 14px; font-weight: 500;`;
const StatusPill = styled.span`padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;
  background: ${p => ({ approved: 'rgba(118,195,38,0.12)', pending: 'rgba(247,166,85,0.12)', suspended: 'rgba(255,94,126,0.12)', rejected: 'rgba(255,94,126,0.12)' }[p.status])};
  color: ${p => ({ approved: '#76C326', pending: '#F7A655', suspended: '#FF5E7E', rejected: '#FF5E7E' }[p.status])};`;

const ALL_CATS = ['dairy', 'vegetables', 'fruits', 'poultry', 'fish', 'meat', 'beverages', 'grains', 'spices'];

const VendorProfilePage = () => {
  const dispatch = useDispatch();
  const { myProfile, loading, success } = useSelector(s => s.vendors);

  const [shop, setShop] = useState({ shopName: '', description: '', categories: [] });
  const [location, setLocation] = useState({ address: '', city: 'Dakar', region: '' });
  const [contact, setContact] = useState({ phone: '', email: '', whatsapp: '' });
  const [bank, setBank] = useState({ bankName: '', accountNumber: '', accountName: '', waveNumber: '', orangeMoneyNumber: '' });

  useEffect(() => { dispatch(fetchMyVendorProfile()); }, [dispatch]);

  useEffect(() => {
    if (myProfile) {
      setShop({ shopName: myProfile.shopName || '', description: myProfile.description || '', categories: myProfile.categories || [] });
      setLocation(myProfile.location || { address: '', city: 'Dakar', region: '' });
      setContact(myProfile.contact || { phone: '', email: '', whatsapp: '' });
      setBank(myProfile.bankInfo || { bankName: '', accountNumber: '', accountName: '', waveNumber: '', orangeMoneyNumber: '' });
    }
  }, [myProfile]);

  useEffect(() => {
    if (success) { setTimeout(() => dispatch(clearVendorSuccess()), 3000); }
  }, [success, dispatch]);

  const toggleCat = (cat) => {
    setShop(s => ({
      ...s,
      categories: s.categories.includes(cat) ? s.categories.filter(c => c !== cat) : [...s.categories, cat]
    }));
  };

  const handleSave = () => {
    dispatch(updateMyVendorProfile({ shopName: shop.shopName, description: shop.description, categories: shop.categories, location, contact, bankInfo: bank }));
  };

  if (!myProfile && loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--sub-text)' }}>Loading...</div>;

  return (
    <div>
      {success && <Success>{success}</Success>}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{myProfile?.shopName}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 13, color: 'var(--sub-text)' }}>Status:</span>
            <StatusPill status={myProfile?.status}>{myProfile?.status}</StatusPill>
          </div>
        </div>
      </div>

      <Card>
        <CardTitle><FiStore /> Shop Info</CardTitle>
        <FormGrid>
          <FormGroup full>
            <Label>Shop Name *</Label>
            <Input value={shop.shopName} onChange={e => setShop(s => ({ ...s, shopName: e.target.value }))} />
          </FormGroup>
          <FormGroup full>
            <Label>Description</Label>
            <Textarea value={shop.description} onChange={e => setShop(s => ({ ...s, description: e.target.value }))} placeholder="Tell customers about your farm..." />
          </FormGroup>
          <FormGroup full>
            <Label>Product Categories</Label>
            <CheckboxGroup>
              {ALL_CATS.map(cat => (
                <CheckLabel key={cat} checked={shop.categories.includes(cat)}>
                  <input type="checkbox" style={{ display: 'none' }} checked={shop.categories.includes(cat)} onChange={() => toggleCat(cat)} />
                  {cat}
                </CheckLabel>
              ))}
            </CheckboxGroup>
          </FormGroup>
        </FormGrid>
      </Card>

      <Card>
        <CardTitle><FiMapPin /> Location</CardTitle>
        <FormGrid>
          <FormGroup full>
            <Label>Address</Label>
            <Input value={location.address || ''} onChange={e => setLocation(l => ({ ...l, address: e.target.value }))} placeholder="Street address" />
          </FormGroup>
          <FormGroup>
            <Label>City</Label>
            <Input value={location.city || ''} onChange={e => setLocation(l => ({ ...l, city: e.target.value }))} />
          </FormGroup>
          <FormGroup>
            <Label>Region</Label>
            <Input value={location.region || ''} onChange={e => setLocation(l => ({ ...l, region: e.target.value }))} placeholder="e.g. Dakar" />
          </FormGroup>
        </FormGrid>
      </Card>

      <Card>
        <CardTitle><FiPhone /> Contact Info</CardTitle>
        <FormGrid>
          <FormGroup>
            <Label>Phone</Label>
            <Input value={contact.phone || ''} onChange={e => setContact(c => ({ ...c, phone: e.target.value }))} placeholder="+221 XX XXX XX XX" />
          </FormGroup>
          <FormGroup>
            <Label>Email</Label>
            <Input type="email" value={contact.email || ''} onChange={e => setContact(c => ({ ...c, email: e.target.value }))} />
          </FormGroup>
          <FormGroup>
            <Label>WhatsApp</Label>
            <Input value={contact.whatsapp || ''} onChange={e => setContact(c => ({ ...c, whatsapp: e.target.value }))} placeholder="+221 XX XXX XX XX" />
          </FormGroup>
        </FormGrid>
      </Card>

      <Card>
        <CardTitle><FiCreditCard /> Payment Info (for payouts)</CardTitle>
        <FormGrid>
          <FormGroup>
            <Label>Bank Name</Label>
            <Input value={bank.bankName || ''} onChange={e => setBank(b => ({ ...b, bankName: e.target.value }))} />
          </FormGroup>
          <FormGroup>
            <Label>Account Number</Label>
            <Input value={bank.accountNumber || ''} onChange={e => setBank(b => ({ ...b, accountNumber: e.target.value }))} />
          </FormGroup>
          <FormGroup full>
            <Label>Account Name</Label>
            <Input value={bank.accountName || ''} onChange={e => setBank(b => ({ ...b, accountName: e.target.value }))} />
          </FormGroup>
          <FormGroup>
            <Label>Wave Number</Label>
            <Input value={bank.waveNumber || ''} onChange={e => setBank(b => ({ ...b, waveNumber: e.target.value }))} />
          </FormGroup>
          <FormGroup>
            <Label>Orange Money Number</Label>
            <Input value={bank.orangeMoneyNumber || ''} onChange={e => setBank(b => ({ ...b, orangeMoneyNumber: e.target.value }))} />
          </FormGroup>
        </FormGrid>
      </Card>

      <SaveBtn onClick={handleSave} disabled={loading}><FiSave />{loading ? 'Saving...' : 'Save Profile'}</SaveBtn>
    </div>
  );
};

export default VendorProfilePage;

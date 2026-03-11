import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FiStore, FiMapPin, FiPhone, FiArrowRight } from 'react-icons/fi';
import { registerVendor } from '../../store/slices/vendorSlice';
import logo from '../../assets/logo.jpg';

const Page = styled.div`min-height: 100vh; background: #F8F9FA; display: flex; align-items: center; justify-content: center; padding: 24px;`;
const Box = styled.div`background: #fff; border-radius: 16px; padding: 40px; width: 100%; max-width: 560px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);`;
const Header = styled.div`text-align: center; margin-bottom: 32px;`;
const Logo = styled.img`width: 64px; height: 64px; object-fit: contain; border-radius: 12px; margin-bottom: 12px;`;
const Title = styled.h1`font-size: 24px; font-weight: 700; color: #111800; margin: 0 0 8px;`;
const Sub = styled.p`font-size: 14px; color: var(--sub-text); margin: 0;`;
const FormGroup = styled.div`display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px;`;
const Label = styled.label`font-size: 13px; font-weight: 600; color: var(--text);`;
const Input = styled.input`padding: 11px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; &:focus { border-color: #76C326; }`;
const Textarea = styled.textarea`padding: 11px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; resize: vertical; min-height: 80px; &:focus { border-color: #76C326; }`;
const SectionLabel = styled.div`font-size: 12px; font-weight: 700; color: var(--sub-text); text-transform: uppercase; letter-spacing: 0.8px; margin: 20px 0 12px; display: flex; align-items: center; gap: 8px; svg { color: #76C326; }`;
const CheckboxGroup = styled.div`display: flex; flex-wrap: wrap; gap: 8px;`;
const CheckLabel = styled.label`display: flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid ${p => p.checked ? '#76C326' : '#E8E8E8'}; border-radius: 20px; font-size: 13px; cursor: pointer; background: ${p => p.checked ? 'rgba(118,195,38,0.08)' : '#fff'}; color: ${p => p.checked ? '#76C326' : 'var(--sub-text)'}; transition: all 0.15s;`;
const SubmitBtn = styled.button`width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; background: #76C326; color: #fff; border: none; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; margin-top: 24px; &:hover { background: #5fa31f; } &:disabled { opacity: 0.6; cursor: not-allowed; }`;
const ErrorMsg = styled.div`background: rgba(255,94,126,0.08); color: #FF5E7E; border: 1px solid rgba(255,94,126,0.2); border-radius: 8px; padding: 12px 16px; font-size: 14px; margin-bottom: 16px;`;

const ALL_CATS = ['dairy', 'vegetables', 'fruits', 'poultry', 'fish', 'meat', 'beverages', 'grains', 'spices'];

const VendorRegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, myProfile } = useSelector(s => s.vendors);

  const [form, setForm] = useState({
    shopName: '', description: '', categories: [],
    city: 'Dakar', address: '', region: '',
    phone: '', email: ''
  });

  useEffect(() => {
    if (myProfile) navigate('/vendor/dashboard');
  }, [myProfile, navigate]);

  const toggle = (cat) => setForm(f => ({
    ...f,
    categories: f.categories.includes(cat) ? f.categories.filter(c => c !== cat) : [...f.categories, cat]
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.shopName) return;
    await dispatch(registerVendor({
      shopName: form.shopName,
      description: form.description,
      categories: form.categories,
      location: { city: form.city, address: form.address, region: form.region },
      contact: { phone: form.phone, email: form.email }
    }));
  };

  return (
    <Page>
      <Box>
        <Header>
          <Logo src={logo} alt="Torodo Marketplace" />
          <Title>Register Your Shop</Title>
          <Sub>Join the Torodo Marketplace — sell your agricultural products to thousands of customers</Sub>
        </Header>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <form onSubmit={handleSubmit}>
          <SectionLabel><FiStore /> Shop Information</SectionLabel>
          <FormGroup>
            <Label>Shop / Farm Name *</Label>
            <Input value={form.shopName} onChange={e => setForm(f => ({ ...f, shopName: e.target.value }))} placeholder="e.g. Ferme Diallo, Fresh Harvest Dakar..." required />
          </FormGroup>
          <FormGroup>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Tell customers about your farm and what you sell..." />
          </FormGroup>
          <FormGroup>
            <Label>Product Categories (select all that apply)</Label>
            <CheckboxGroup>
              {ALL_CATS.map(cat => (
                <CheckLabel key={cat} checked={form.categories.includes(cat)}>
                  <input type="checkbox" style={{ display: 'none' }} checked={form.categories.includes(cat)} onChange={() => toggle(cat)} />
                  {cat}
                </CheckLabel>
              ))}
            </CheckboxGroup>
          </FormGroup>

          <SectionLabel><FiMapPin /> Location</SectionLabel>
          <FormGroup>
            <Label>City</Label>
            <Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Dakar" />
          </FormGroup>
          <FormGroup>
            <Label>Address</Label>
            <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Street / neighborhood" />
          </FormGroup>

          <SectionLabel><FiPhone /> Contact</SectionLabel>
          <FormGroup>
            <Label>Phone *</Label>
            <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+221 77 XXX XX XX" />
          </FormGroup>
          <FormGroup>
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="shop@email.com" />
          </FormGroup>

          <SubmitBtn type="submit" disabled={loading || !form.shopName}>
            {loading ? 'Submitting...' : <><FiArrowRight /> Submit Application</>}
          </SubmitBtn>
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--sub-text)', marginTop: 12 }}>
            Your application will be reviewed by an admin before your shop goes live.
          </p>
        </form>
      </Box>
    </Page>
  );
};

export default VendorRegisterPage;

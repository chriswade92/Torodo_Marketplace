import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX } from 'react-icons/fi';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../../store/slices/productSlice';

const TopBar = styled.div`display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;`;
const SearchBox = styled.div`display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #E8E8E8; border-radius: 8px; padding: 8px 14px; flex: 1; max-width: 320px; svg { color: var(--sub-text); }`;
const SearchInput = styled.input`border: none; outline: none; font-size: 14px; width: 100%; background: transparent;`;
const AddBtn = styled.button`display: flex; align-items: center; gap: 8px; padding: 10px 20px; background: #76C326; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; &:hover { background: #5fa31f; }`;
const Table = styled.table`width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06);`;
const Th = styled.th`padding: 14px 16px; text-align: left; font-size: 12px; font-weight: 600; color: var(--sub-text); text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #F0F0F0;`;
const Td = styled.td`padding: 14px 16px; font-size: 14px; color: var(--text); border-bottom: 1px solid #F9F9F9;`;
const StatusBadge = styled.span`padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;
  background: ${p => ({ active: 'rgba(118,195,38,0.12)', inactive: 'rgba(136,136,136,0.12)', out_of_stock: 'rgba(255,94,126,0.12)', discontinued: 'rgba(136,136,136,0.12)' }[p.status] || '#F5F5F5')};
  color: ${p => ({ active: '#76C326', inactive: '#888', out_of_stock: '#FF5E7E', discontinued: '#888' }[p.status] || '#888')};`;
const ActionBtn = styled.button`background: none; border: none; cursor: pointer; padding: 6px; border-radius: 6px; color: ${p => p.danger ? '#FF5E7E' : 'var(--sub-text)'}; font-size: 16px; &:hover { background: ${p => p.danger ? 'rgba(255,94,126,0.1)' : '#F5F5F5'}; }`;

const Modal = styled.div`position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px;`;
const ModalBox = styled.div`background: #fff; border-radius: 16px; padding: 32px; width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto;`;
const ModalTitle = styled.h3`font-size: 20px; font-weight: 700; margin: 0 0 24px; color: var(--text);`;
const FormGrid = styled.div`display: grid; grid-template-columns: 1fr 1fr; gap: 16px;`;
const FormGroup = styled.div`display: flex; flex-direction: column; gap: 6px; ${p => p.full && 'grid-column: 1/-1;'}`;
const Label = styled.label`font-size: 13px; font-weight: 600; color: var(--text);`;
const Input = styled.input`padding: 10px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; &:focus { border-color: #76C326; }`;
const Select = styled.select`padding: 10px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; background: #fff; &:focus { border-color: #76C326; }`;
const Textarea = styled.textarea`padding: 10px 14px; border: 1px solid #E8E8E8; border-radius: 8px; font-size: 14px; outline: none; resize: vertical; min-height: 80px; &:focus { border-color: #76C326; }`;
const ModalActions = styled.div`display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px;`;
const CancelBtn = styled.button`padding: 10px 20px; border: 1px solid #E8E8E8; background: #fff; border-radius: 8px; font-size: 14px; cursor: pointer;`;
const SaveBtn = styled.button`padding: 10px 24px; background: #76C326; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; &:hover { background: #5fa31f; } &:disabled { opacity: 0.6; cursor: not-allowed; }`;
const EmptyState = styled.div`text-align: center; padding: 60px 20px; color: var(--sub-text);`;

const CATEGORIES = ['dairy', 'vegetables', 'fruits', 'poultry', 'fish', 'meat', 'beverages', 'grains', 'spices'];
const UNITS = ['kg', 'g', 'l', 'ml', 'pieces', 'bottles', 'packets'];

const BLANK = { name: '', description: '', category: 'vegetables', subcategory: '', price: '', unit: 'kg', quantity: '', lowStockThreshold: 10, featured: false };

const VendorProductsPage = () => {
  const dispatch = useDispatch();
  const { products, loading } = useSelector(s => s.products);
  const { myProfile } = useSelector(s => s.vendors);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (myProfile?._id) dispatch(fetchProducts({ vendor: myProfile._id, limit: 100 }));
  }, [dispatch, myProfile]);

  const filtered = (products || []).filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => { setEditing(null); setForm(BLANK); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description, category: p.category, subcategory: p.subcategory || '', price: p.price, unit: p.inventory.unit, quantity: p.inventory.quantity, lowStockThreshold: p.inventory.lowStockThreshold, featured: p.featured });
    setShowModal(true);
  };

  const handleSave = async () => {
    const payload = {
      name: form.name, description: form.description, category: form.category,
      subcategory: form.subcategory || undefined, price: parseFloat(form.price),
      inventory: { quantity: parseInt(form.quantity), unit: form.unit, lowStockThreshold: parseInt(form.lowStockThreshold) },
      featured: form.featured
    };
    if (editing) {
      await dispatch(updateProduct({ id: editing, data: payload }));
    } else {
      await dispatch(createProduct(payload));
    }
    setShowModal(false);
    if (myProfile?._id) dispatch(fetchProducts({ vendor: myProfile._id, limit: 100 }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Discontinue this product?')) {
      await dispatch(deleteProduct(id));
      if (myProfile?._id) dispatch(fetchProducts({ vendor: myProfile._id, limit: 100 }));
    }
  };

  return (
    <div>
      <TopBar>
        <SearchBox>
          <FiSearch />
          <SearchInput placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <FiX style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />}
        </SearchBox>
        <AddBtn onClick={openAdd}><FiPlus /> Add Product</AddBtn>
      </TopBar>

      {filtered.length === 0 ? (
        <EmptyState>
          <FiPackage style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }} />
          <p>No products yet. Add your first product!</p>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Product</Th><Th>Category</Th><Th>Price (FCFA)</Th><Th>Stock</Th><Th>Status</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p._id}>
                <Td><strong>{p.name}</strong>{p.featured && <span style={{ marginLeft: 8, fontSize: 11, color: '#F7A655', background: 'rgba(247,166,85,0.12)', padding: '2px 8px', borderRadius: 10 }}>Featured</span>}</Td>
                <Td style={{ textTransform: 'capitalize' }}>{p.category}</Td>
                <Td>{Math.round(p.price).toLocaleString('fr-SN')}</Td>
                <Td>{p.inventory.quantity} {p.inventory.unit}</Td>
                <Td><StatusBadge status={p.status}>{p.status.replace('_', ' ')}</StatusBadge></Td>
                <Td>
                  <ActionBtn onClick={() => openEdit(p)}><FiEdit2 /></ActionBtn>
                  <ActionBtn danger onClick={() => handleDelete(p._id)}><FiTrash2 /></ActionBtn>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {showModal && (
        <Modal onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <ModalBox>
            <ModalTitle>{editing ? 'Edit Product' : 'Add New Product'}</ModalTitle>
            <FormGrid>
              <FormGroup full>
                <Label>Product Name *</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Fresh Tomatoes" />
              </FormGroup>
              <FormGroup full>
                <Label>Description *</Label>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Product description..." />
              </FormGroup>
              <FormGroup>
                <Label>Category *</Label>
                <Select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>Unit *</Label>
                <Select value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>Price (FCFA) *</Label>
                <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0" min="0" />
              </FormGroup>
              <FormGroup>
                <Label>Stock Quantity *</Label>
                <Input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" min="0" />
              </FormGroup>
              <FormGroup>
                <Label>Low Stock Alert</Label>
                <Input type="number" value={form.lowStockThreshold} onChange={e => setForm(f => ({ ...f, lowStockThreshold: e.target.value }))} min="0" />
              </FormGroup>
              <FormGroup style={{ justifyContent: 'flex-end', paddingBottom: 2 }}>
                <Label>Featured Product</Label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} />
                  <span style={{ fontSize: 13 }}>Show as featured</span>
                </label>
              </FormGroup>
            </FormGrid>
            <ModalActions>
              <CancelBtn onClick={() => setShowModal(false)}>Cancel</CancelBtn>
              <SaveBtn onClick={handleSave} disabled={loading || !form.name || !form.price || !form.quantity}>
                {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add Product'}
              </SaveBtn>
            </ModalActions>
          </ModalBox>
        </Modal>
      )}
    </div>
  );
};

export default VendorProductsPage;

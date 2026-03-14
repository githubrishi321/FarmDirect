import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../services/authService';
import { getFarmerSummary, getWorkerSummary } from '../services/reviewService';
import { getMyOrders } from '../services/orderService';
import { getMyProducts } from '../services/productService';
import { getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../services/userService';
import StarRating from '../components/StarRating';

const roleColors = {
    farmer: 'bg-green-500', customer: 'bg-blue-500',
    worker: 'bg-purple-500', admin: 'bg-red-500',
};
const roleEmoji = { farmer: '🌾', customer: '🛒', worker: '🚚', admin: '🛡️' };
const LABEL_ICONS = { Home: '🏠', Work: '💼', Other: '📍' };
const ADDR_EMPTY = { label: 'Home', street: '', city: '', state: '', pincode: '' };

// ─── Reusable input field ─────────────────────────────────────────────────────
const Field = ({ label, name, value, onChange, type = 'text', disabled, placeholder }) => (
    <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1">{label}</label>
        <input
            type={type} name={name} value={value} onChange={onChange}
            disabled={disabled} placeholder={placeholder}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50
                       focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition
                       disabled:opacity-60 disabled:cursor-not-allowed"
        />
    </div>
);

// ─── Address Manager (customer only) ─────────────────────────────────────────
const AddressManager = () => {
    const [addresses, setAddresses] = useState([]);
    const [form, setForm] = useState(ADDR_EMPTY);
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState(null);

    useEffect(() => {
        getAddresses().then(({ data }) => setAddresses(data.data)).catch(() => { });
    }, []);

    const refresh = (data) => setAddresses(data);
    const startAdd = () => { setForm(ADDR_EMPTY); setEditId(null); setShowForm(true); setMsg(null); };
    const startEdit = (a) => {
        setForm({ label: a.label, street: a.street, city: a.city, state: a.state, pincode: a.pincode });
        setEditId(a._id); setShowForm(true); setMsg(null);
    };
    const cancel = () => { setShowForm(false); setEditId(null); };

    const handleSave = async (e) => {
        e.preventDefault(); setSaving(true); setMsg(null);
        try {
            const { data } = editId
                ? await updateAddress(editId, form)
                : await addAddress(form);
            refresh(data.data); setShowForm(false); setEditId(null);
            setMsg({ type: 'success', text: editId ? '✅ Address updated!' : '✅ Address added!' });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save address' });
        } finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this address?')) return;
        try { const { data } = await deleteAddress(id); refresh(data.data); }
        catch { setMsg({ type: 'error', text: 'Failed to delete address' }); }
    };

    const handleSetDefault = async (id) => {
        try { const { data } = await setDefaultAddress(id); refresh(data.data); }
        catch { setMsg({ type: 'error', text: 'Failed to set default' }); }
    };

    const fc = (name, label, placeholder) => (
        <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">{label}</label>
            <input type="text" name={name} value={form[name]}
                onChange={(e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))}
                placeholder={placeholder} required
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50
                           focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        </div>
    );

    const msgBanner = (m) => m && (
        <p className={`text-xs px-3 py-2 rounded-xl ${m.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {m.text}
        </p>
    );

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-700">📍 Saved Addresses</h3>
                {!showForm && (
                    <button onClick={startAdd}
                        className="text-xs bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1.5 rounded-xl transition">
                        ＋ Add Address
                    </button>
                )}
            </div>

            {addresses.length === 0 && !showForm && (
                <p className="text-sm text-gray-400">No saved addresses yet. Add one to speed up checkout!</p>
            )}

            <div className="space-y-3">
                {addresses.map((a) => (
                    <div key={a._id} className="border border-gray-100 rounded-xl p-4 flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-gray-800 text-sm">{LABEL_ICONS[a.label] || '📍'} {a.label}</span>
                                {a.isDefault && (
                                    <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">Default</span>
                                )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{a.street}</p>
                            <p className="text-sm text-gray-500">{a.city}, {a.state} — {a.pincode}</p>
                        </div>
                        <div className="flex flex-col gap-1.5 shrink-0">
                            {!a.isDefault && (
                                <button onClick={() => handleSetDefault(a._id)}
                                    className="text-xs text-green-600 hover:underline font-medium">Set Default</button>
                            )}
                            <button onClick={() => startEdit(a)}
                                className="text-xs text-blue-600 hover:underline font-medium">Edit</button>
                            <button onClick={() => handleDelete(a._id)}
                                className="text-xs text-red-500 hover:underline font-medium">Delete</button>
                        </div>
                    </div>
                ))}
            </div>

            {showForm && (
                <form onSubmit={handleSave} className="border-t border-gray-100 pt-4 mt-4 space-y-3">
                    <p className="text-sm font-bold text-gray-700">{editId ? 'Edit Address' : 'New Address'}</p>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Label</label>
                        <div className="flex gap-2">
                            {['Home', 'Work', 'Other'].map((l) => (
                                <button key={l} type="button"
                                    onClick={() => setForm((p) => ({ ...p, label: l }))}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${form.label === l ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                                        }`}>
                                    {LABEL_ICONS[l]} {l}
                                </button>
                            ))}
                        </div>
                    </div>
                    {fc('street', 'Street Address', 'Building, street, area')}
                    <div className="grid grid-cols-3 gap-3">
                        {fc('city', 'City', 'City')}
                        {fc('state', 'State', 'State')}
                        {fc('pincode', 'Pincode', '6-digit')}
                    </div>
                    {msgBanner(msg)}
                    <div className="flex gap-2">
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold text-sm rounded-xl transition">
                            {saving ? 'Saving...' : (editId ? 'Update' : 'Add Address')}
                        </button>
                        <button type="button" onClick={cancel}
                            className="flex-1 py-2.5 border border-gray-200 text-gray-600 font-semibold text-sm rounded-xl hover:bg-gray-50 transition">
                            Cancel
                        </button>
                    </div>
                </form>
            )}
            {!showForm && msgBanner(msg)}
        </div>
    );
};

// ─── Profile Page ─────────────────────────────────────────────────────────────
const ProfilePage = () => {
    const { user, updateUser } = useAuth();

    const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileMsg, setProfileMsg] = useState(null);

    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
    const [pwSaving, setPwSaving] = useState(false);
    const [pwMsg, setPwMsg] = useState(null);

    const [stats, setStats] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                if (user?.role === 'farmer') {
                    const [prodRes, ratingRes] = await Promise.allSettled([getMyProducts(), getFarmerSummary()]);
                    setStats({
                        products: prodRes.status === 'fulfilled' ? prodRes.value.data.data.length : 0,
                        rating: ratingRes.status === 'fulfilled' ? ratingRes.value.data : null,
                    });
                } else if (user?.role === 'customer') {
                    const { data } = await getMyOrders();
                    const orders = data.data;
                    setStats({ orders: orders.length, totalSpend: orders.reduce((s, o) => s + o.totalAmount, 0) });
                } else if (user?.role === 'worker') {
                    const { data } = await getWorkerSummary();
                    setStats({ rating: data });
                }
            } catch { /* silently fail */ }
        };
        load();
    }, [user?.role]);

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setProfileSaving(true); setProfileMsg(null);
        try {
            const { data } = await updateProfile(profileForm);
            updateUser(data.user);
            setProfileMsg({ type: 'success', text: '✅ Profile updated successfully!' });
        } catch (err) {
            setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        } finally { setProfileSaving(false); }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (pwForm.newPassword !== pwForm.confirm) { setPwMsg({ type: 'error', text: 'Passwords do not match' }); return; }
        if (pwForm.newPassword.length < 6) { setPwMsg({ type: 'error', text: 'Password must be at least 6 characters' }); return; }
        setPwSaving(true); setPwMsg(null);
        try {
            await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
            setPwMsg({ type: 'success', text: '✅ Password changed successfully!' });
            setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
        } catch (err) {
            setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
        } finally { setPwSaving(false); }
    };

    const msgClass = (type) =>
        `text-sm px-4 py-2.5 rounded-xl ${type === 'success'
            ? 'bg-green-50 border border-green-200 text-green-700'
            : 'bg-red-50 border border-red-200 text-red-700'}`;

    return (
        <div className="max-w-2xl mx-auto space-y-6">

            {/* ── Avatar + Role Card ── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex items-center gap-5">
                <div className={`w-20 h-20 rounded-2xl ${roleColors[user?.role] || 'bg-gray-500'}
                                flex items-center justify-center text-3xl text-white font-black shrink-0`}>
                    {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                    <h2 className="text-2xl font-black text-gray-900 truncate">{user?.name}</h2>
                    <p className="text-gray-400 text-sm truncate">{user?.email}</p>
                    <span className={`inline-flex items-center gap-1.5 mt-2 text-xs px-3 py-1 rounded-full font-semibold text-white ${roleColors[user?.role]}`}>
                        {roleEmoji[user?.role]} {user?.role}
                    </span>
                </div>
            </div>

            {/* ── Role-specific Stats ── */}
            {stats && (
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-bold text-gray-700 mb-4">📊 Your Stats</h3>

                    {user?.role === 'farmer' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                                <p className="text-3xl font-black text-green-600">{stats.products}</p>
                                <p className="text-sm text-gray-500 mt-1">🌾 Products Listed</p>
                            </div>
                            {stats.rating?.summary ? (
                                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                                    <StarRating value={stats.rating.summary.overall} readOnly size="md" />
                                    <p className="text-sm text-gray-500 mt-1">
                                        ⭐ Overall Rating · {stats.rating.count} review{stats.rating.count !== 1 ? 's' : ''}
                                    </p>
                                </div>
                            ) : (
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                                    <p className="text-gray-400 text-sm">⭐ No ratings yet</p>
                                </div>
                            )}
                        </div>
                    )}

                    {user?.role === 'customer' && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                                <p className="text-3xl font-black text-blue-600">{stats.orders}</p>
                                <p className="text-sm text-gray-500 mt-1">📦 Orders Placed</p>
                            </div>
                            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                                <p className="text-3xl font-black text-green-600">₹{stats.totalSpend}</p>
                                <p className="text-sm text-gray-500 mt-1">💰 Total Spent</p>
                            </div>
                        </div>
                    )}

                    {user?.role === 'worker' && (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                            {stats.rating?.summary ? (
                                <>
                                    <StarRating value={stats.rating.summary.delivery} readOnly size="md" />
                                    <p className="text-sm text-gray-500 mt-1">
                                        🚚 Delivery Rating · {stats.rating.count} review{stats.rating.count !== 1 ? 's' : ''}
                                    </p>
                                </>
                            ) : (
                                <p className="text-gray-400 text-sm">🚚 No delivery ratings yet</p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* ── Address Manager (customers only) ── */}
            {user?.role === 'customer' && <AddressManager />}

            {/* ── Edit Profile ── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-700 mb-5">✏️ Edit Profile</h3>
                <form onSubmit={handleProfileSave} className="space-y-4">
                    <Field label="Full Name" name="name" value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        placeholder="Your name" />
                    <Field label="Email" name="email" value={user?.email} disabled />
                    <Field label="Phone Number" name="phone" value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="e.g. 9876543210" />
                    <Field label="Role" name="role" value={user?.role} disabled />

                    {profileMsg && <p className={msgClass(profileMsg.type)}>{profileMsg.text}</p>}

                    <button type="submit" disabled={profileSaving}
                        className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-60
                                   text-white font-bold rounded-xl transition text-sm">
                        {profileSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>

            {/* ── Change Password ── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-700 mb-5">🔐 Change Password</h3>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <Field label="Current Password" name="currentPassword" type="password"
                        value={pwForm.currentPassword}
                        onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                        placeholder="Enter current password" />
                    <Field label="New Password" name="newPassword" type="password"
                        value={pwForm.newPassword}
                        onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                        placeholder="At least 6 characters" />
                    <Field label="Confirm New Password" name="confirm" type="password"
                        value={pwForm.confirm}
                        onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                        placeholder="Repeat new password" />

                    {pwMsg && <p className={msgClass(pwMsg.type)}>{pwMsg.text}</p>}

                    <button type="submit" disabled={pwSaving}
                        className="w-full py-2.5 bg-gray-800 hover:bg-gray-900 disabled:opacity-60
                                   text-white font-bold rounded-xl transition text-sm">
                        {pwSaving ? 'Updating...' : 'Change Password'}
                    </button>
                </form>
            </div>

        </div>
    );
};

export default ProfilePage;

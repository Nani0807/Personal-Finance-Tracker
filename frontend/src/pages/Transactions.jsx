import React, { useEffect, useState } from 'react';
import { transactionService, categoryService } from '../services/api';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Calendar, 
  AlertCircle, 
  X,
  Heading,
  DollarSign,
  FileText
} from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    categoryId: ''
  });
  
  // Edit modal state
  const [editingTx, setEditingTx] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    amount: '',
    date: '',
    type: '',
    categoryId: '',
    description: ''
  });
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [filters]); // Refetch transactions whenever filters change

  const fetchData = async () => {
    try {
      setLoading(true);
      const [txData, catData] = await Promise.all([
        transactionService.getAll(filters),
        categoryService.getAll()
      ]);
      setTransactions(txData);
      setCategories(catData);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch transaction records.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction record?')) return;
    try {
      await transactionService.delete(id);
      setTransactions(prev => prev.filter(tx => tx.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete transaction.');
    }
  };

  // Open edit modal
  const openEditModal = (tx) => {
    setEditingTx(tx);
    setEditFormData({
      title: tx.title,
      amount: tx.amount.toString(),
      date: tx.date,
      type: tx.type,
      categoryId: tx.category?.id?.toString() || '',
      description: tx.description || ''
    });
    setEditError('');
  };

  // Handle Edit form change
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  // Submit Edit form
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');

    if (!editFormData.title || !editFormData.amount || !editFormData.date || !editFormData.categoryId) {
      setEditError('Please fill in all required fields.');
      return;
    }

    if (parseFloat(editFormData.amount) <= 0) {
      setEditError('Amount must be positive.');
      return;
    }

    // Check category matches type
    const category = categories.find(cat => cat.id.toString() === editFormData.categoryId);
    if (category && category.type !== editFormData.type) {
      setEditError(`Category matches type ${category.type}, but you selected ${editFormData.type}.`);
      return;
    }

    try {
      setEditLoading(true);
      await transactionService.update(editingTx.id, editFormData);
      setEditingTx(null); // Close modal
      fetchData(); // Refresh list
    } catch (err) {
      console.error(err);
      setEditError(err.response?.data?.error || err.response?.data?.message || 'Failed to update transaction.');
    } finally {
      setEditLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Filter category list based on edit type in modal
  const editFilteredCategories = categories.filter(cat => cat.type === editFormData.type);

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="fw-bold text-dark mb-1">Transaction Ledger</h1>
        <p className="text-muted small">View, search, and manage all your historical income and expense transactions</p>
      </div>

      {error && (
        <div className="alert alert-danger border-0 shadow-sm rounded-3 mb-4">
          {error}
        </div>
      )}

      {/* Filter and Search Panel */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-4 mb-4">
        <div className="row g-3 align-items-end">
          {/* Search Input */}
          <div className="col-12 col-md-4">
            <label className="form-label text-secondary small fw-semibold">Search Title</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-0">
                <Search size={18} className="text-muted" />
              </span>
              <input
                type="text"
                name="search"
                className="form-control bg-light border-0"
                placeholder="e.g. Salary, Grocery..."
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="col-12 col-sm-6 col-md-3">
            <label className="form-label text-secondary small fw-semibold">Type</label>
            <select
              name="type"
              className="form-select bg-light border-0"
              value={filters.type}
              onChange={handleFilterChange}
            >
              <option value="">All Transactions</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="col-12 col-sm-6 col-md-3">
            <label className="form-label text-secondary small fw-semibold">Category</label>
            <select
              name="categoryId"
              className="form-select bg-light border-0"
              value={filters.categoryId}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.categoryName} ({cat.type.toLowerCase()})</option>
              ))}
            </select>
          </div>

          {/* Clear Filters Button */}
          <div className="col-12 col-md-2 text-md-end">
            <button
              className="btn btn-light w-100 border text-secondary fw-semibold"
              onClick={() => setFilters({ search: '', type: '', categoryId: '' })}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted mb-0">No transaction records match your filters.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle custom-table mb-0">
              <thead>
                <tr>
                  <th className="border-0 text-secondary py-3">Title</th>
                  <th className="border-0 text-secondary py-3">Category</th>
                  <th className="border-0 text-secondary py-3">Date</th>
                  <th className="border-0 text-secondary py-3">Type</th>
                  <th className="border-0 text-secondary py-3 text-end">Amount</th>
                  <th className="border-0 text-secondary py-3 text-center" style={{ width: '100px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3">
                      <div className="fw-semibold text-dark">{tx.title}</div>
                      <div className="text-muted small text-truncate" style={{ maxWidth: '300px' }}>{tx.description || 'No description'}</div>
                    </td>
                    <td className="py-3">
                      <span className="badge category-badge bg-light text-dark border">
                        {tx.category ? tx.category.categoryName : 'Uncategorized'}
                      </span>
                    </td>
                    <td className="py-3 text-secondary small">
                      <div className="d-flex align-items-center gap-1-5">
                        <Calendar size={14} />
                        {tx.date}
                      </div>
                    </td>
                    <td className="py-3">
                      <span className={`badge ${tx.type === 'INCOME' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} px-2.5 py-1 border-0`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`py-3 text-end fw-bold ${tx.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                      {tx.type === 'INCOME' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-3 text-center">
                      <div className="d-flex justify-content-center gap-2">
                        <button 
                          className="btn btn-icon btn-light" 
                          onClick={() => openEditModal(tx)}
                          title="Edit"
                        >
                          <Edit3 size={16} className="text-secondary" />
                        </button>
                        <button 
                          className="btn btn-icon btn-light btn-delete-hover" 
                          onClick={() => handleDelete(tx.id)}
                          title="Delete"
                        >
                          <Trash2 size={16} className="text-danger" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Transaction Modal overlay */}
      {editingTx && (
        <div className="modal-overlay d-flex align-items-center justify-content-center p-3">
          <div className="modal-card bg-white p-4 p-md-5 rounded-4 shadow-lg w-100" style={{ maxWidth: '550px' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold text-dark mb-0">Edit Transaction</h4>
              <button className="btn btn-icon bg-light" onClick={() => setEditingTx(null)}>
                <X size={20} />
              </button>
            </div>

            {editError && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 border-0 rounded-3 mb-4">
                <AlertCircle size={18} />
                <div className="small fw-semibold">{editError}</div>
              </div>
            )}

            <form onSubmit={handleEditSubmit}>
              {/* Type Switcher */}
              <div className="mb-3">
                <label className="form-label text-secondary small fw-semibold">Type</label>
                <div className="row g-2">
                  <div className="col-6">
                    <input
                      type="radio"
                      className="btn-check"
                      name="type"
                      id="edit-type-expense"
                      value="EXPENSE"
                      checked={editFormData.type === 'EXPENSE'}
                      onChange={handleEditChange}
                    />
                    <label 
                      className={`btn w-100 py-2 rounded-3 fw-semibold border ${
                        editFormData.type === 'EXPENSE' ? 'btn-danger-active' : 'btn-outline-secondary'
                      }`} 
                      htmlFor="edit-type-expense"
                    >
                      Expense
                    </label>
                  </div>
                  <div className="col-6">
                    <input
                      type="radio"
                      className="btn-check"
                      name="type"
                      id="edit-type-income"
                      value="INCOME"
                      checked={editFormData.type === 'INCOME'}
                      onChange={handleEditChange}
                    />
                    <label 
                      className={`btn w-100 py-2 rounded-3 fw-semibold border ${
                        editFormData.type === 'INCOME' ? 'btn-success-active' : 'btn-outline-secondary'
                      }`} 
                      htmlFor="edit-type-income"
                    >
                      Income
                    </label>
                  </div>
                </div>
              </div>

              {/* Title */}
              <div className="mb-3">
                <label className="form-label text-secondary small fw-semibold">Title</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-0">
                    <Heading size={18} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    name="title"
                    className="form-control bg-light border-0"
                    value={editFormData.title}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              {/* Amount and Date */}
              <div className="row mb-3">
                <div className="col-6">
                  <label className="form-label text-secondary small fw-semibold">Amount (₹)</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0">
                      <IndianRupee size={18} className="text-muted" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      name="amount"
                      className="form-control bg-light border-0"
                      value={editFormData.amount}
                      onChange={handleEditChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-6">
                  <label className="form-label text-secondary small fw-semibold">Date</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0">
                      <Calendar size={18} className="text-muted" />
                    </span>
                    <input
                      type="date"
                      name="date"
                      className="form-control bg-light border-0"
                      value={editFormData.date}
                      onChange={handleEditChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Category */}
              <div className="mb-3">
                <label className="form-label text-secondary small fw-semibold">Category</label>
                <select
                  name="categoryId"
                  className="form-select bg-light border-0"
                  value={editFormData.categoryId}
                  onChange={handleEditChange}
                  required
                >
                  <option value="" disabled>-- Select Category --</option>
                  {editFilteredCategories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="form-label text-secondary small fw-semibold">Description</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-0 align-items-start pt-2">
                    <FileText size={18} className="text-muted" />
                  </span>
                  <textarea
                    name="description"
                    className="form-control bg-light border-0"
                    rows="2.5"
                    placeholder="Details about this transaction"
                    value={editFormData.description}
                    onChange={handleEditChange}
                  ></textarea>
                </div>
              </div>

              {/* Actions */}
              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary flex-grow-1 py-2.5 rounded-3 fw-semibold"
                  disabled={editLoading}
                >
                  {editLoading ? 'Saving...' : 'Update Record'}
                </button>
                <button
                  type="button"
                  className="btn btn-light py-2.5 px-4 rounded-3 border fw-semibold text-secondary"
                  onClick={() => setEditingTx(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;

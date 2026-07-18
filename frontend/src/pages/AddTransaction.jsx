import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { transactionService, categoryService } from '../services/api';
import { PlusCircle, Heading, IndianRupee, Calendar, FileText, ChevronLeft, AlertCircle, CheckCircle } from 'lucide-react';

const AddTransaction = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    type: 'EXPENSE',
    categoryId: '',
    description: ''
  });
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    // Filter categories based on transaction type (INCOME or EXPENSE)
    const filtered = categories.filter(cat => cat.type === formData.type);
    setFilteredCategories(filtered);
    
    // Automatically select the first category of that type if available,
    // or reset categoryId if not.
    if (filtered.length > 0) {
      setFormData(prev => ({ ...prev, categoryId: filtered[0].id.toString() }));
    } else {
      setFormData(prev => ({ ...prev, categoryId: '' }));
    }
  }, [formData.type, categories]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories', err);
      setError('Failed to load categories. Please define some categories first.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Field Validation
    if (!formData.title || !formData.amount || !formData.date || !formData.categoryId || !formData.type) {
      setError('Please fill in all required fields.');
      return;
    }

    if (parseFloat(formData.amount) <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }

    try {
      setLoading(true);
      await transactionService.create(formData);
      setSuccess('Transaction logged successfully!');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to save transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Back button */}
      <div className="mb-3">
        <Link to="/" className="text-secondary text-decoration-none small d-flex align-items-center gap-1">
          <ChevronLeft size={16} />
          Back to Dashboard
        </Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="auth-logo-wrapper mx-0">
                <PlusCircle className="text-primary" size={28} />
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">Add Transaction</h3>
                <p className="text-muted small mb-0 font-sans">Record a new income or expense entry</p>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 border-0 rounded-3 mb-4" role="alert">
                <AlertCircle size={18} className="flex-shrink-0" />
                <div className="small fw-semibold">{error}</div>
              </div>
            )}

            {success && (
              <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-3 border-0 rounded-3 mb-4" role="alert">
                <CheckCircle size={18} className="flex-shrink-0" />
                <div className="small fw-semibold">{success}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Type Switcher */}
              <div className="mb-4">
                <label className="form-label text-secondary small fw-semibold">Transaction Type</label>
                <div className="row g-2">
                  <div className="col-6">
                    <input
                      type="radio"
                      className="btn-check"
                      name="type"
                      id="type-expense"
                      value="EXPENSE"
                      checked={formData.type === 'EXPENSE'}
                      onChange={handleChange}
                    />
                    <label 
                      className={`btn w-100 py-2.5 rounded-3 fw-semibold border d-flex align-items-center justify-content-center gap-1.5 ${
                        formData.type === 'EXPENSE' ? 'btn-danger-active' : 'btn-outline-secondary'
                      }`} 
                      htmlFor="type-expense"
                    >
                      Expense
                    </label>
                  </div>
                  <div className="col-6">
                    <input
                      type="radio"
                      className="btn-check"
                      name="type"
                      id="type-income"
                      value="INCOME"
                      checked={formData.type === 'INCOME'}
                      onChange={handleChange}
                    />
                    <label 
                      className={`btn w-100 py-2.5 rounded-3 fw-semibold border d-flex align-items-center justify-content-center gap-1.5 ${
                        formData.type === 'INCOME' ? 'btn-success-active' : 'btn-outline-secondary'
                      }`} 
                      htmlFor="type-income"
                    >
                      Income
                    </label>
                  </div>
                </div>
              </div>

              {/* Title Input */}
              <div className="mb-3">
                <label className="form-label text-secondary small fw-semibold">Title <span className="text-danger">*</span></label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-0">
                    <Heading size={18} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    name="title"
                    className="form-control bg-light border-0 py-2"
                    placeholder="e.g. Weekly Groceries, Web Freelancing"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Amount and Date row */}
              <div className="row mb-3">
                <div className="col-12 col-sm-6 mb-3 mb-sm-0">
                  <label className="form-label text-secondary small fw-semibold">Amount (₹) <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0">
                      <IndianRupee size={18} className="text-muted" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      name="amount"
                      className="form-control bg-light border-0 py-2"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary small fw-semibold">Date <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0">
                      <Calendar size={18} className="text-muted" />
                    </span>
                    <input
                      type="date"
                      name="date"
                      className="form-control bg-light border-0 py-2"
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Category Dropdown */}
              <div className="mb-3">
                <label className="form-label text-secondary small fw-semibold">Category <span className="text-danger">*</span></label>
                <select
                  name="categoryId"
                  className="form-select bg-light border-0 py-2"
                  value={formData.categoryId}
                  onChange={handleChange}
                  required
                >
                  {filteredCategories.length === 0 ? (
                    <option value="" disabled>-- No categories defined for {formData.type.toLowerCase()} --</option>
                  ) : (
                    filteredCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                    ))
                  )}
                </select>
                <div className="form-text small mt-1">
                  Manage categories in the <Link to="/categories" className="text-decoration-none">Categories Panel</Link>
                </div>
              </div>

              {/* Description Input */}
              <div className="mb-4">
                <label className="form-label text-secondary small fw-semibold">Description</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-0 align-items-start pt-2">
                    <FileText size={18} className="text-muted" />
                  </span>
                  <textarea
                    name="description"
                    className="form-control bg-light border-0 py-2"
                    rows="3"
                    placeholder="Provide details about this transaction (optional)"
                    value={formData.description}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary flex-grow-1 py-2.5 rounded-3 fw-semibold"
                  disabled={loading || filteredCategories.length === 0}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Saving...
                    </>
                  ) : (
                    'Save Transaction'
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-light py-2.5 px-4 rounded-3 border fw-semibold text-secondary"
                  onClick={() => navigate('/')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTransaction;

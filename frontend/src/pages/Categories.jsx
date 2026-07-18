import React, { useState, useEffect } from 'react';
import { categoryService } from '../services/api';
import { 
  FolderPlus, 
  Trash2, 
  Edit3, 
  AlertCircle, 
  CheckCircle,
  X,
  RefreshCw
} from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states for Add / Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    categoryName: '',
    type: 'EXPENSE'
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch categories.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.categoryName.trim() || !formData.type) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setFormLoading(true);
      if (isEditing) {
        // Update category
        const updated = await categoryService.update(editingId, formData);
        setSuccess('Category updated successfully!');
        setCategories(prev => prev.map(cat => cat.id === editingId ? updated : cat));
        resetForm();
      } else {
        // Create category
        const created = await categoryService.create(formData);
        setSuccess('Category created successfully!');
        setCategories(prev => [...prev, created]);
        setFormData({ categoryName: '', type: 'EXPENSE' });
      }
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to save category.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (cat) => {
    setIsEditing(true);
    setEditingId(cat.id);
    setFormData({
      categoryName: cat.categoryName,
      type: cat.type
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deleting this category will cascade delete all linked transactions. Are you sure?')) return;
    try {
      await categoryService.delete(id);
      setCategories(prev => prev.filter(cat => cat.id !== id));
      setSuccess('Category deleted successfully!');
      setTimeout(() => setSuccess(''), 2000);
      if (isEditing && editingId === id) resetForm();
    } catch (err) {
      console.error(err);
      setError('Failed to delete category.');
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({ categoryName: '', type: 'EXPENSE' });
    setError('');
  };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="fw-bold text-dark mb-1">Categories Configuration</h1>
        <p className="text-muted small">Add and manage transaction category labels for your cash flow ledger</p>
      </div>

      {success && (
        <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-3 border-0 shadow-sm rounded-3 mb-4">
          <CheckCircle size={18} className="flex-shrink-0" />
          <div className="small fw-semibold">{success}</div>
        </div>
      )}

      <div className="row g-4">
        {/* Form Column - Left */}
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              {isEditing ? (
                <>
                  <RefreshCw size={20} className="text-primary" />
                  Update Category
                </>
              ) : (
                <>
                  <FolderPlus size={20} className="text-primary" />
                  Add Category
                </>
              )}
            </h5>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 border-0 rounded-3 mb-3">
                <AlertCircle size={18} className="flex-shrink-0" />
                <div className="small fw-semibold">{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Category Name */}
              <div className="mb-3">
                <label className="form-label text-secondary small fw-semibold">Category Name</label>
                <input
                  type="text"
                  name="categoryName"
                  className="form-control bg-light border-0 py-2"
                  placeholder="e.g. Subscriptions, Salary..."
                  value={formData.categoryName}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Category Type */}
              <div className="mb-4">
                <label className="form-label text-secondary small fw-semibold">Type</label>
                <select
                  name="type"
                  className="form-select bg-light border-0 py-2"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="EXPENSE">Expense Category</option>
                  <option value="INCOME">Income Category</option>
                </select>
              </div>

              {/* Action buttons */}
              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary flex-grow-1 py-2 rounded-3 fw-semibold"
                  disabled={formLoading}
                >
                  {formLoading ? 'Saving...' : isEditing ? 'Update' : 'Add Category'}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    className="btn btn-light border py-2 px-3 rounded-3 text-secondary"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* List Column - Right */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
            <h5 className="fw-bold text-dark mb-3">Category List</h5>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : categories.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted mb-0">No categories defined yet.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle custom-table mb-0">
                  <thead>
                    <tr>
                      <th className="border-0 text-secondary py-2">Category Name</th>
                      <th className="border-0 text-secondary py-2">Type</th>
                      <th className="border-0 text-secondary py-2 text-center" style={{ width: '120px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="py-2.5 fw-semibold text-dark">
                          {cat.categoryName}
                        </td>
                        <td className="py-2.5">
                          <span className={`badge ${cat.type === 'INCOME' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} px-2.5 py-1 border-0`}>
                            {cat.type}
                          </span>
                        </td>
                        <td className="py-2.5 text-center">
                          <div className="d-flex justify-content-center gap-2">
                            <button 
                              className="btn btn-icon btn-light" 
                              onClick={() => handleEdit(cat)}
                              title="Edit"
                            >
                              <Edit3 size={16} className="text-secondary" />
                            </button>
                            <button 
                              className="btn btn-icon btn-light btn-delete-hover" 
                              onClick={() => handleDelete(cat.id)}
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
        </div>
      </div>
    </div>
  );
};

export default Categories;

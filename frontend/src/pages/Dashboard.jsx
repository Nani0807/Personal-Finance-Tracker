import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import { 
  TrendingUp, 
  TrendingDown, 
  Scale, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar,
  DollarSign,
  Plus,
  ReceiptText
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Legend 
} from 'recharts';

// Custom colors for charts
const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#8b5cf6', '#6b7280'];

const Dashboard = () => {
  const [data, setData] = useState({
    totalIncome: 0,
    totalExpense: 0,
    currentBalance: 0,
    recentTransactions: [],
    categoryExpenses: [],
    monthlyTrends: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const summary = await dashboardService.getSummary();
      setData(summary);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading your financial dashboard...</p>
      </div>
    );
  }

  // Format currency helper
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Pie chart data prep: Category summary
  const pieData = data.categoryExpenses.map(item => ({
    name: item.categoryName,
    value: item.totalAmount
  }));

  // Bar chart data prep: Monthly trend
  const barData = data.monthlyTrends.map(item => ({
    name: item.month,
    Income: item.income,
    Expense: item.expense
  }));

  return (
    <div className="container py-4">
      {/* Header Row */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold text-dark mb-1">Financial Summary</h1>
          <p className="text-muted small mb-0">Track your cashflow and analyze your spending trends</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/add-transaction" className="btn btn-primary d-flex align-items-center gap-2">
            <Plus size={18} />
            Add Transaction
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger border-0 shadow-sm rounded-3 mb-4" role="alert">
          {error}
        </div>
      )}

      {/* Aggregate Cards Grid */}
      <div className="row g-3 mb-4">
        {/* Balance Card */}
        <div className="col-12 col-md-4">
          <div className="card summary-card border-0 shadow-sm rounded-4 balance-gradient p-4">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-white-50 small fw-semibold text-uppercase tracking-wider">Current Savings</span>
                <h2 className="fw-bold text-white mt-1 mb-0">{formatCurrency(data.currentBalance)}</h2>
              </div>
              <div className="card-icon-circle bg-white-20">
                <Scale className="text-white" size={24} />
              </div>
            </div>
            <div className="mt-3 text-white-50 small">
              Accumulated savings balance
            </div>
          </div>
        </div>

        {/* Income Card */}
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card summary-card border-0 shadow-sm rounded-4 bg-white p-4">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase tracking-wider">Total Income</span>
                <h2 className="fw-bold text-success mt-1 mb-0">{formatCurrency(data.totalIncome)}</h2>
              </div>
              <div className="card-icon-circle bg-success-light">
                <TrendingUp className="text-success" size={24} />
              </div>
            </div>
            <div className="mt-3 text-muted small d-flex align-items-center gap-1">
              <ArrowUpRight size={16} className="text-success" />
              <span>Earnings logged this year</span>
            </div>
          </div>
        </div>

        {/* Expense Card */}
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card summary-card border-0 shadow-sm rounded-4 bg-white p-4">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase tracking-wider">Total Expense</span>
                <h2 className="fw-bold text-danger mt-1 mb-0">{formatCurrency(data.totalExpense)}</h2>
              </div>
              <div className="card-icon-circle bg-danger-light">
                <TrendingDown className="text-danger" size={24} />
              </div>
            </div>
            <div className="mt-3 text-muted small d-flex align-items-center gap-1">
              <ArrowDownLeft size={16} className="text-danger" />
              <span>Expenditures logged this year</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="row g-4 mb-4">
        {/* Bar Chart - Monthly Trends */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100">
            <h5 className="fw-bold text-dark mb-3">Monthly Trends</h5>
            {barData.length === 0 ? (
              <div className="d-flex align-items-center justify-content-center h-100 py-5">
                <p className="text-muted small">No transaction history available to show monthly charts.</p>
              </div>
            ) : (
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={barData}
                    margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f3f4f6' }} />
                    <Legend />
                    <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Pie Chart - Expenses Category Share */}
        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100">
            <h5 className="fw-bold text-dark mb-3">Expense by Category</h5>
            {pieData.length === 0 ? (
              <div className="d-flex flex-column align-items-center justify-content-center h-100 py-5 text-center">
                <ReceiptText size={48} className="text-muted mb-2 opacity-50" />
                <p className="text-muted small mb-0">No expense records found.</p>
              </div>
            ) : (
              <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center h-100">
                <div style={{ width: '100%', height: 220, maxWidth: 220 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Custom Legends */}
                <div className="mt-3 mt-sm-0 ms-sm-3 w-100 flex-grow-1">
                  <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: '180px' }}>
                    {pieData.map((item, index) => (
                      <div key={item.name} className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <span 
                            className="legend-color-dot" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          ></span>
                          <span className="small text-secondary fw-semibold text-truncate" style={{ maxWidth: '100px' }}>{item.name}</span>
                        </div>
                        <span className="small text-dark fw-bold">{formatCurrency(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Ledger Row */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold text-dark mb-0">Recent Transactions</h5>
          <Link to="/transactions" className="btn btn-light btn-sm fw-semibold text-primary">
            View All Ledger
          </Link>
        </div>

        {data.recentTransactions.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted mb-0">No transactions recorded yet. Click Add Transaction to start!</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle custom-table mb-0">
              <thead>
                <tr>
                  <th className="border-0 text-secondary py-3">Title</th>
                  <th className="border-0 text-secondary py-3">Category</th>
                  <th className="border-0 text-secondary py-3">Date</th>
                  <th className="border-0 text-secondary py-3 text-end">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.recentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3">
                      <div className="fw-semibold text-dark">{tx.title}</div>
                      <div className="text-muted small text-truncate" style={{ maxWidth: '250px' }}>{tx.description || 'No description'}</div>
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
                    <td className={`py-3 text-end fw-bold ${tx.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                      {tx.type === 'INCOME' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

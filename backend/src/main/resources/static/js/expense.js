// Expense Management Page JS

let expenseModal;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Verify Authentication
    checkAuthentication()
        .then(() => {
            // Initialize bootstrap modal
            expenseModal = new bootstrap.Modal(document.getElementById('expenseModal'));

            // 2. Fetch and render Expenses
            fetchExpenses();

            // 3. Bind event listeners
            document.getElementById('expenseForm').addEventListener('submit', handleFormSubmit);
            document.getElementById('filterForm').addEventListener('submit', handleFilterSubmit);
        });
});

// Fetch Expenses from REST API
function fetchExpenses(category = '', startDate = '', endDate = '') {
    // Build query params
    let url = '/api/expenses';
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    if (params.toString()) {
        url += '?' + params.toString();
    }

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error("Could not load expenses");
            return response.json();
        })
        .then(data => {
            renderExpenseTable(data);
            computeTotalExpenseSum(data);
        })
        .catch(err => {
            console.error("Expense fetch error:", err);
            showAlert("Error loading expense list.", "danger");
        });
}

// Render records into table
function renderExpenseTable(expenses) {
    const tbody = document.getElementById('expenseTableBody');
    tbody.innerHTML = '';

    if (!expenses || expenses.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <i class="bi bi-info-circle me-1"></i> No expense records found matching your filters.
                </td>
            </tr>
        `;
        return;
    }

    expenses.forEach(exp => {
        const row = document.createElement('tr');
        const categoryClass = getCategoryBadgeClass(exp.category);

        row.innerHTML = `
            <td>${formatDate(exp.date)}</td>
            <td><span class="badge-category ${categoryClass}">${exp.category}</span></td>
            <td><span class="text-danger fw-bold">-${formatCurrency(exp.amount)}</span></td>
            <td class="text-muted text-truncate" style="max-width: 250px;">${exp.description || '-'}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-secondary me-1" onclick='openEditExpenseModal(${JSON.stringify(exp)})'>
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteExpenseRecord(${exp.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Compute aggregate sum for page display
// Keep simple for college students to follow
function computeTotalExpenseSum(expenses) {
    const total = expenses.reduce((sum, item) => sum + item.amount, 0);
    document.getElementById('totalExpenseSum').textContent = formatCurrency(total);
}

// Reset form fields and setup modal for creation
function openAddExpenseModal() {
    document.getElementById('expenseForm').reset();
    document.getElementById('expenseId').value = '';
    document.getElementById('expenseModalLabel').textContent = 'Record Expense';
    
    // Set default date to today
    document.getElementById('expenseDate').value = new Date().toISOString().substring(0, 10);
}

// Open modal and pre-fill form fields for editing
window.openEditExpenseModal = function(expense) {
    document.getElementById('expenseId').value = expense.id;
    document.getElementById('expenseAmount').value = expense.amount;
    document.getElementById('expenseCategory').value = expense.category;
    document.getElementById('expenseDate').value = expense.date;
    document.getElementById('expenseDescription').value = expense.description || '';
    
    document.getElementById('expenseModalLabel').textContent = 'Edit Expense Record';
    expenseModal.show();
}

// Handle Add/Edit Form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('expenseId').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    const date = document.getElementById('expenseDate').value;
    const description = document.getElementById('expenseDescription').value.trim();

    const payload = { amount, category, date, description };

    const url = id ? `/api/expenses/${id}` : '/api/expenses';
    const method = id ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    })
    .then(async response => {
        const data = await response.json();
        if (response.ok) {
            showAlert(id ? "Expense record updated successfully." : "Expense record saved successfully.", "success");
            expenseModal.hide();
            fetchExpenses(); // Reload table
        } else {
            throw new Error(data.error || "Failed to save record.");
        }
    })
    .catch(err => {
        showAlert(err.message, "danger");
    });
}

// Handle Delete record click
window.deleteExpenseRecord = function(id) {
    if (!confirm("Are you sure you want to delete this expense record?")) {
        return;
    }

    fetch(`/api/expenses/${id}`, {
        method: 'DELETE'
    })
    .then(async response => {
        const data = await response.json();
        if (response.ok) {
            showAlert("Expense record deleted.", "success");
            fetchExpenses(); // Reload table
        } else {
            throw new Error(data.error || "Failed to delete record.");
        }
    })
    .catch(err => {
        showAlert(err.message, "danger");
    });
}

// Handle Search filters submission
function handleFilterSubmit(e) {
    e.preventDefault();
    const category = document.getElementById('filterCategory').value;
    const startDate = document.getElementById('filterStartDate').value;
    const endDate = document.getElementById('filterEndDate').value;
    fetchExpenses(category, startDate, endDate);
}

// Reset filters to empty and reload
window.resetFilters = function() {
    document.getElementById('filterForm').reset();
    fetchExpenses();
}

// Formatting helpers
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function getCategoryBadgeClass(category) {
    if (!category) return 'bg-other-expense';
    const formatted = category.toLowerCase().trim();
    switch (formatted) {
        case 'food': return 'bg-food';
        case 'transport': return 'bg-transport';
        case 'shopping': return 'bg-shopping';
        case 'bills': return 'bg-bills';
        case 'entertainment': return 'bg-entertainment';
        case 'education': return 'bg-education';
        default: return 'bg-other-expense';
    }
}

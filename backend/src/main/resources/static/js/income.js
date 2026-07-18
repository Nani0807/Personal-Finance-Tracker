// Income Management Page JS

let incomeModal;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Verify Authentication
    checkAuthentication()
        .then(() => {
            // Initialize bootstrap modal
            incomeModal = new bootstrap.Modal(document.getElementById('incomeModal'));

            // 2. Fetch and render Incomes
            fetchIncomes();

            // 3. Bind event listeners
            document.getElementById('incomeForm').addEventListener('submit', handleFormSubmit);
            document.getElementById('filterForm').addEventListener('submit', handleFilterSubmit);
        });
});

// Fetch Incomes from REST API
function fetchIncomes(category = '', startDate = '', endDate = '') {
    // Build query params
    let url = '/api/incomes';
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    if (params.toString()) {
        url += '?' + params.toString();
    }

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error("Could not load incomes");
            return response.json();
        })
        .then(data => {
            renderIncomeTable(data);
            computeTotalIncomeSum(data);
        })
        .catch(err => {
            console.error("Income fetch error:", err);
            showAlert("Error loading income list.", "danger");
        });
}

// Render records into table
function renderIncomeTable(incomes) {
    const tbody = document.getElementById('incomeTableBody');
    tbody.innerHTML = '';

    if (!incomes || incomes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <i class="bi bi-info-circle me-1"></i> No income records found matching your filters.
                </td>
            </tr>
        `;
        return;
    }

    incomes.forEach(inc => {
        const row = document.createElement('tr');
        const categoryClass = getCategoryBadgeClass(inc.category);

        row.innerHTML = `
            <td>${formatDate(inc.date)}</td>
            <td><span class="badge-category ${categoryClass}">${inc.category}</span></td>
            <td><span class="text-success fw-bold">+${formatCurrency(inc.amount)}</span></td>
            <td class="text-muted text-truncate" style="max-width: 250px;">${inc.description || '-'}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-secondary me-1" onclick='openEditIncomeModal(${JSON.stringify(inc)})'>
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteIncomeRecord(${inc.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Compute aggregate sum for page display
function computeTotalIncomeSum(incomes) {
    const total = incomes.reduce((sum, item) => sum + item.amount, 0);
    document.getElementById('totalIncomeSum').textContent = formatCurrency(total);
}

// Reset form fields and setup modal for creation
function openAddIncomeModal() {
    document.getElementById('incomeForm').reset();
    document.getElementById('incomeId').value = '';
    document.getElementById('incomeModalLabel').textContent = 'Record Income';
    
    // Set default date to today
    document.getElementById('incomeDate').value = new Date().toISOString().substring(0, 10);
}

// Open modal and pre-fill form fields for editing
window.openEditIncomeModal = function(income) {
    document.getElementById('incomeId').value = income.id;
    document.getElementById('incomeAmount').value = income.amount;
    document.getElementById('incomeCategory').value = income.category;
    document.getElementById('incomeDate').value = income.date;
    document.getElementById('incomeDescription').value = income.description || '';
    
    document.getElementById('incomeModalLabel').textContent = 'Edit Income Record';
    incomeModal.show();
}

// Handle Add/Edit Form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('incomeId').value;
    const amount = parseFloat(document.getElementById('incomeAmount').value);
    const category = document.getElementById('incomeCategory').value;
    const date = document.getElementById('incomeDate').value;
    const description = document.getElementById('incomeDescription').value.trim();

    const payload = { amount, category, date, description };

    const url = id ? `/api/incomes/${id}` : '/api/incomes';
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
            showAlert(id ? "Income record updated successfully." : "Income record saved successfully.", "success");
            incomeModal.hide();
            fetchIncomes(); // Reload table
        } else {
            throw new Error(data.error || "Failed to save record.");
        }
    })
    .catch(err => {
        showAlert(err.message, "danger");
    });
}

// Handle Delete record click
window.deleteIncomeRecord = function(id) {
    if (!confirm("Are you sure you want to delete this income record?")) {
        return;
    }

    fetch(`/api/incomes/${id}`, {
        method: 'DELETE'
    })
    .then(async response => {
        const data = await response.json();
        if (response.ok) {
            showAlert("Income record deleted.", "success");
            fetchIncomes(); // Reload table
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
    fetchIncomes(category, startDate, endDate);
}

// Reset filters to empty and reload
window.resetFilters = function() {
    document.getElementById('filterForm').reset();
    fetchIncomes();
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
    if (!category) return 'bg-other-income';
    const formatted = category.toLowerCase().trim();
    switch (formatted) {
        case 'salary': return 'bg-salary';
        case 'business': return 'bg-business';
        case 'freelance': return 'bg-freelance';
        default: return 'bg-other-income';
    }
}

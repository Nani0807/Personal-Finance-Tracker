// Dashboard page logic

document.addEventListener("DOMContentLoaded", () => {
    // 1. Verify User Session & fetch profile information
    checkAuthentication()
        .then(() => {
            // 2. Fetch Dashboard stats
            fetchDashboardSummary();
        });
});

// Fetch total aggregates and last 5 transactions
function fetchDashboardSummary() {
    fetch('/api/dashboard/summary')
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load dashboard summary data");
            }
            return response.json();
        })
        .then(data => {
            // Update Card values
            document.getElementById('balanceValue').textContent = formatCurrency(data.balance);
            document.getElementById('incomeValue').textContent = formatCurrency(data.totalIncome);
            document.getElementById('expenseValue').textContent = formatCurrency(data.totalExpense);

            // Style Net Balance depending on positive/negative
            const balanceCard = document.querySelector('.stat-balance');
            if (data.balance < 0) {
                balanceCard.style.background = 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)';
            } else {
                balanceCard.style.background = 'var(--primary-gradient)';
            }

            // Fill recent transactions table
            renderRecentTransactions(data.recentTransactions);
        })
        .catch(err => {
            console.error("Dashboard error:", err);
            showAlert("Error loading dashboard metrics.", "danger");
        });
}

// Render recent transactions list
function renderRecentTransactions(transactions) {
    const tbody = document.getElementById('recentTransactionsBody');
    tbody.innerHTML = ''; // Clear contents

    if (!transactions || transactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <i class="bi bi-info-circle me-1"></i> No transactions found. Let's record some incomes or expenses!
                </td>
            </tr>
        `;
        return;
    }

    transactions.forEach(tx => {
        const row = document.createElement('tr');
        
        // Type Badge styling
        const typeBadge = tx.type === 'INCOME' 
            ? '<span class="badge bg-success-subtle text-success border border-success-subtle px-2">Income</span>'
            : '<span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2">Expense</span>';

        // Category Badge class mapping
        const categoryClass = getCategoryBadgeClass(tx.category);
        const categoryBadge = `<span class="badge-category ${categoryClass}">${tx.category}</span>`;

        // Amount display with green/red sign
        const amountDisplay = tx.type === 'INCOME'
            ? `<span class="text-success fw-bold">+${formatCurrency(tx.amount)}</span>`
            : `<span class="text-danger fw-bold">-${formatCurrency(tx.amount)}</span>`;

        row.innerHTML = `
            <td>${formatDate(tx.date)}</td>
            <td>${typeBadge}</td>
            <td>${categoryBadge}</td>
            <td>${amountDisplay}</td>
            <td class="text-muted text-truncate" style="max-width: 200px;">${tx.description || '-'}</td>
        `;
        tbody.appendChild(row);
    });
}

// Helper: Format Currency to USD style
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Helper: Format dates from "YYYY-MM-DD" to readable "Jul 14, 2026"
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Helper: Match category names with their CSS classes
function getCategoryBadgeClass(category) {
    if (!category) return 'bg-other-expense';
    
    const formatted = category.toLowerCase().trim();
    switch (formatted) {
        // Incomes
        case 'salary': return 'bg-salary';
        case 'business': return 'bg-business';
        case 'freelance': return 'bg-freelance';
        case 'other': return 'bg-other-income';
        
        // Expenses
        case 'food': return 'bg-food';
        case 'transport': return 'bg-transport';
        case 'shopping': return 'bg-shopping';
        case 'bills': return 'bg-bills';
        case 'entertainment': return 'bg-entertainment';
        case 'education': return 'bg-education';
        default: return 'bg-other-expense';
    }
}

// Reports and Analytics Page JS

document.addEventListener("DOMContentLoaded", () => {
    // 1. Verify Session Auth
    checkAuthentication()
        .then(() => {
            // 2. Fetch data & initialize charts
            fetchReportSummary();
            fetchCategoryDistribution();
            fetchMonthlyComparisons();
        });
});

// Fetch KPI values for cards
function fetchReportSummary() {
    fetch('/api/dashboard/summary')
        .then(response => {
            if (!response.ok) throw new Error("Could not load summary");
            return response.json();
        })
        .then(data => {
            document.getElementById('repBalance').textContent = formatCurrency(data.balance);
            document.getElementById('repIncome').textContent = formatCurrency(data.totalIncome);
            document.getElementById('repExpense').textContent = formatCurrency(data.totalExpense);
        })
        .catch(err => console.error("Report summary error:", err));
}

// Fetch and draw category Pie Charts
function fetchCategoryDistribution() {
    fetch('/api/dashboard/reports/categories')
        .then(response => {
            if (!response.ok) throw new Error("Could not load category statistics");
            return response.json();
        })
        .then(data => {
            // Render Income Pie Chart
            renderCategoryPieChart(
                'incomePieChart', 
                'noIncomeMsg', 
                data.income, 
                ['#10b981', '#6366f1', '#0ea5e9', '#64748b'] // Salary, Business, Freelance, Other
            );

            // Render Expense Pie Chart
            renderCategoryPieChart(
                'expensePieChart', 
                'noExpenseMsg', 
                data.expense, 
                ['#f59e0b', '#06b6d4', '#ec4899', '#ef4444', '#a855f7', '#84cc16', '#64748b'] // Food, Transport, Shopping, Bills, Entertainment, Education, Other
            );
        })
        .catch(err => console.error("Category distribution error:", err));
}

// Draw individual category pie chart using Chart.js
function renderCategoryPieChart(canvasId, errorMsgId, categoryData, colors) {
    const canvas = document.getElementById(canvasId);
    const errorMsg = document.getElementById(errorMsgId);

    const keys = Object.keys(categoryData);
    const values = Object.values(categoryData);

    if (keys.length === 0) {
        canvas.classList.add('d-none');
        errorMsg.classList.remove('d-none');
        return;
    }

    canvas.classList.remove('d-none');
    errorMsg.classList.add('d-none');

    new Chart(canvas, {
        type: 'doughnut', // Doughnut style looks more modern than raw Pie
        data: {
            labels: keys,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, keys.length),
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            family: 'Outfit',
                            size: 12
                        },
                        padding: 15
                    }
                }
            },
            cutout: '65%' // Hollow index look
        }
    });
}

// Fetch and draw Monthly comparative Bar Chart
function fetchMonthlyComparisons() {
    fetch('/api/dashboard/reports/monthly')
        .then(response => {
            if (!response.ok) throw new Error("Could not load monthly trend");
            return response.json();
        })
        .then(data => {
            renderMonthlyBarChart(data);
        })
        .catch(err => console.error("Monthly statistics error:", err));
}

// Draw comparative bar chart
function renderMonthlyBarChart(data) {
    const ctx = document.getElementById('monthlyChart').getContext('2d');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [
                {
                    label: 'Income',
                    data: data.income,
                    backgroundColor: '#10b981', // green
                    borderRadius: 6,
                    borderWidth: 0
                },
                {
                    label: 'Expense',
                    data: data.expense,
                    backgroundColor: '#ef4444', // red
                    borderRadius: 6,
                    borderWidth: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: {
                            family: 'Outfit',
                            size: 13
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: 'Outfit'
                        }
                    }
                },
                y: {
                    grid: {
                        color: '#f1f5f9'
                    },
                    ticks: {
                        font: {
                            family: 'Outfit'
                        },
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Format Currency helper
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

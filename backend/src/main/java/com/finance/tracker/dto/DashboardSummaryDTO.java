package com.finance.tracker.dto;

import com.finance.tracker.entity.Transaction;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDTO {
    private Double totalIncome;
    private Double totalExpense;
    private Double currentBalance;
    private List<Transaction> recentTransactions;
    private List<CategorySumDTO> categoryExpenses;
    private List<MonthlySumDTO> monthlyTrends;
}

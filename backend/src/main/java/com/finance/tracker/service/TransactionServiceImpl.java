package com.finance.tracker.service;

import com.finance.tracker.entity.Category;
import com.finance.tracker.entity.Transaction;
import com.finance.tracker.entity.User;
import com.finance.tracker.repository.CategoryRepository;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.UserRepository;
import com.finance.tracker.dto.DashboardSummaryDTO;
import com.finance.tracker.dto.CategorySumDTO;
import com.finance.tracker.dto.MonthlySumDTO;
import com.finance.tracker.exception.FinanceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Autowired
    public TransactionServiceImpl(TransactionRepository transactionRepository,
                                  CategoryRepository categoryRepository,
                                  UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<Transaction> getAllTransactions(Long userId) {
        // Validate user first
        userRepository.findById(userId)
                .orElseThrow(() -> new FinanceException("User not found with ID: " + userId));
        return transactionRepository.findByUser_IdOrderByDateDesc(userId);
    }

    @Override
    public List<Transaction> getFilteredTransactions(Long userId, String type, Long categoryId, String search) {
        // Validate user first
        userRepository.findById(userId)
                .orElseThrow(() -> new FinanceException("User not found with ID: " + userId));

        // Format search query if not null
        String searchQuery = (search == null || search.trim().isEmpty()) ? null : search.trim();
        return transactionRepository.findFilteredTransactions(userId, type, categoryId, searchQuery);
    }

    @Override
    public Transaction getTransactionById(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new FinanceException("Transaction not found with ID: " + id));
    }

    @Override
    public Transaction createTransaction(Transaction transaction) {
        validateTransaction(transaction);

        // Fetch managed user and category
        User user = userRepository.findById(transaction.getUser().getId())
                .orElseThrow(() -> new FinanceException("User not found with ID: " + transaction.getUser().getId()));
        Category category = categoryRepository.findById(transaction.getCategory().getId())
                .orElseThrow(() -> new FinanceException("Category not found with ID: " + transaction.getCategory().getId()));

        // Ensure category type matches transaction type
        if (!category.getType().equalsIgnoreCase(transaction.getType())) {
            throw new FinanceException("Transaction type (" + transaction.getType() + 
                    ") does not match Category type (" + category.getType() + ").");
        }

        transaction.setUser(user);
        transaction.setCategory(category);
        return transactionRepository.save(transaction);
    }

    @Override
    public Transaction updateTransaction(Long id, Transaction transactionDetails) {
        Transaction transaction = getTransactionById(id);
        validateTransaction(transactionDetails);

        Category category = categoryRepository.findById(transactionDetails.getCategory().getId())
                .orElseThrow(() -> new FinanceException("Category not found with ID: " + transactionDetails.getCategory().getId()));

        if (!category.getType().equalsIgnoreCase(transactionDetails.getType())) {
            throw new FinanceException("Transaction type (" + transactionDetails.getType() + 
                    ") does not match Category type (" + category.getType() + ").");
        }

        transaction.setTitle(transactionDetails.getTitle().trim());
        transaction.setAmount(transactionDetails.getAmount());
        transaction.setDate(transactionDetails.getDate());
        transaction.setDescription(transactionDetails.getDescription());
        transaction.setType(transactionDetails.getType());
        transaction.setCategory(category);

        return transactionRepository.save(transaction);
    }

    @Override
    public void deleteTransaction(Long id) {
        Transaction transaction = getTransactionById(id);
        transactionRepository.delete(transaction);
    }

    @Override
    public DashboardSummaryDTO getDashboardSummary(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new FinanceException("User not found with ID: " + userId));

        Double totalIncome = transactionRepository.sumAmountByUserIdAndType(userId, "INCOME");
        Double totalExpense = transactionRepository.sumAmountByUserIdAndType(userId, "EXPENSE");
        
        // Round values to 2 decimal places
        totalIncome = Math.round(totalIncome * 100.0) / 100.0;
        totalExpense = Math.round(totalExpense * 100.0) / 100.0;
        Double currentBalance = Math.round((totalIncome - totalExpense) * 100.0) / 100.0;

        List<Transaction> recentTransactions = transactionRepository.findTop5ByUser_IdOrderByDateDesc(userId);

        // Map Category Expenses
        List<Object[]> categorySums = transactionRepository.getCategoryWiseSum(userId, "EXPENSE");
        List<CategorySumDTO> categoryExpenses = new ArrayList<>();
        for (Object[] row : categorySums) {
            String categoryName = (String) row[0];
            Double totalAmount = Math.round(((Double) row[1]) * 100.0) / 100.0;
            categoryExpenses.add(new CategorySumDTO(categoryName, totalAmount));
        }

        // Map Monthly Trends
        List<Object[]> monthlyTrendSum = transactionRepository.getMonthlyTrendSum(userId);
        Map<String, MonthlySumDTO> monthlyTrendsMap = new LinkedHashMap<>();
        for (Object[] row : monthlyTrendSum) {
            String month = (String) row[0];
            Double amount = Math.round(((Double) row[1]) * 100.0) / 100.0;
            String type = (String) row[2];

            MonthlySumDTO trend = monthlyTrendsMap.computeIfAbsent(month, m -> new MonthlySumDTO(m, 0.0, 0.0));
            if ("INCOME".equals(type)) {
                trend.setIncome(amount);
            } else if ("EXPENSE".equals(type)) {
                trend.setExpense(amount);
            }
        }
        List<MonthlySumDTO> monthlyTrends = new ArrayList<>(monthlyTrendsMap.values());

        return new DashboardSummaryDTO(totalIncome, totalExpense, currentBalance, recentTransactions, categoryExpenses, monthlyTrends);
    }

    private void validateTransaction(Transaction transaction) {
        if (transaction.getTitle() == null || transaction.getTitle().trim().isEmpty()) {
            throw new FinanceException("Transaction title is required");
        }
        if (transaction.getAmount() == null || transaction.getAmount() <= 0) {
            throw new FinanceException("Transaction amount must be greater than zero");
        }
        if (transaction.getDate() == null) {
            throw new FinanceException("Transaction date is required");
        }
        if (transaction.getType() == null || (!transaction.getType().equals("INCOME") && !transaction.getType().equals("EXPENSE"))) {
            throw new FinanceException("Transaction type must be INCOME or EXPENSE");
        }
        if (transaction.getCategory() == null || transaction.getCategory().getId() == null) {
            throw new FinanceException("Transaction category is required");
        }
    }
}

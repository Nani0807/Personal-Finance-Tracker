package com.finance.tracker.service;

import com.finance.tracker.entity.Transaction;
import com.finance.tracker.dto.DashboardSummaryDTO;
import java.util.List;

public interface TransactionService {
    List<Transaction> getAllTransactions(Long userId);
    List<Transaction> getFilteredTransactions(Long userId, String type, Long categoryId, String search);
    Transaction getTransactionById(Long id);
    Transaction createTransaction(Transaction transaction);
    Transaction updateTransaction(Long id, Transaction transactionDetails);
    void deleteTransaction(Long id);
    DashboardSummaryDTO getDashboardSummary(Long userId);
}

package com.finance.tracker.repository;

import com.finance.tracker.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUser_IdOrderByDateDesc(Long userId);
    
    List<Transaction> findTop5ByUser_IdOrderByDateDesc(Long userId);


    boolean existsByCategoryId(Long categoryId);
    
    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId " +
           "AND (:type IS NULL OR t.type = :type) " +
           "AND (:categoryId IS NULL OR t.category.id = :categoryId) " +
           "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY t.date DESC")
    List<Transaction> findFilteredTransactions(
            @Param("userId") Long userId,
            @Param("type") String type,
            @Param("categoryId") Long categoryId,
            @Param("search") String search);

    @Query("SELECT COALESCE(SUM(t.amount), 0.0) FROM Transaction t WHERE t.user.id = :userId AND t.type = :type")
    Double sumAmountByUserIdAndType(@Param("userId") Long userId, @Param("type") String type);

    @Query("SELECT t.category.categoryName, SUM(t.amount) FROM Transaction t WHERE t.user.id = :userId AND t.type = :type GROUP BY t.category.categoryName")
    List<Object[]> getCategoryWiseSum(@Param("userId") Long userId, @Param("type") String type);

    @Query("SELECT FUNCTION('MONTHNAME', t.date), SUM(t.amount), t.type FROM Transaction t " +
           "WHERE t.user.id = :userId AND FUNCTION('YEAR', t.date) = FUNCTION('YEAR', CURRENT_DATE) " +
           "GROUP BY FUNCTION('MONTH', t.date), FUNCTION('MONTHNAME', t.date), t.type " +
           "ORDER BY FUNCTION('MONTH', t.date)")
    List<Object[]> getMonthlyTrendSum(@Param("userId") Long userId);
}

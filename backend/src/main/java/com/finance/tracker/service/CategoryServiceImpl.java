package com.finance.tracker.service;

import com.finance.tracker.entity.Category;
import com.finance.tracker.repository.CategoryRepository;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.exception.FinanceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    @Autowired
    public CategoryServiceImpl(CategoryRepository categoryRepository, TransactionRepository transactionRepository) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Override
    public List<Category> getCategoriesByType(String type) {
        if (!type.equals("INCOME") && !type.equals("EXPENSE")) {
            throw new FinanceException("Category type must be INCOME or EXPENSE");
        }
        return categoryRepository.findByType(type);
    }

    @Override
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new FinanceException("Category not found with ID: " + id));
    }

    @Override
    public Category createCategory(Category category) {
        if (category.getCategoryName() == null || category.getCategoryName().trim().isEmpty()) {
            throw new FinanceException("Category name cannot be empty");
        }
        if (category.getType() == null || (!category.getType().equals("INCOME") && !category.getType().equals("EXPENSE"))) {
            throw new FinanceException("Category type must be INCOME or EXPENSE");
        }

        // Check for duplicates
        if (categoryRepository.existsByCategoryNameAndType(category.getCategoryName().trim(), category.getType())) {
            throw new FinanceException("Category with this name and type already exists");
        }

        category.setCategoryName(category.getCategoryName().trim());
        return categoryRepository.save(category);
    }

    @Override
    public Category updateCategory(Long id, Category categoryDetails) {
        Category category = getCategoryById(id);

        if (categoryDetails.getCategoryName() == null || categoryDetails.getCategoryName().trim().isEmpty()) {
            throw new FinanceException("Category name cannot be empty");
        }
        if (categoryDetails.getType() == null || (!categoryDetails.getType().equals("INCOME") && !categoryDetails.getType().equals("EXPENSE"))) {
            throw new FinanceException("Category type must be INCOME or EXPENSE");
        }

        // Check if there is another category with same name and type
        categoryRepository.findByCategoryNameAndType(categoryDetails.getCategoryName().trim(), categoryDetails.getType())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new FinanceException("Another category with this name and type already exists");
                    }
                });

        category.setCategoryName(categoryDetails.getCategoryName().trim());
        category.setType(categoryDetails.getType());
        return categoryRepository.save(category);
    }

    @Override
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);

        if (transactionRepository.existsByCategoryId(id)) {
            throw new FinanceException(
                "Cannot delete category '" + category.getCategoryName() +
                "' because it has existing transactions. Please delete or reassign those transactions first."
            );
        }

        categoryRepository.delete(category);
    }
}
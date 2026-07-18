package com.finance.tracker.controller;

import com.finance.tracker.dto.DashboardSummaryDTO;
import com.finance.tracker.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final TransactionService transactionService;

    @Autowired
    public DashboardController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // GET /api/dashboard/summary - Fetch unified stats for React dashboard
    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDTO> getDashboardSummary(@RequestParam("userId") Long userId) {
        DashboardSummaryDTO summary = transactionService.getDashboardSummary(userId);
        return ResponseEntity.ok(summary);
    }
}

package com.example.backend.controller;

import com.example.backend.model.Expense;
import com.example.backend.model.User;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/expenses")
@CrossOrigin(origins = "http://localhost:5173")
public class ExpenseController {

    private final ExpenseRepository repository;
    private final AuthService authService;

    public ExpenseController(ExpenseRepository repository, AuthService authService) {
        this.repository = repository;
        this.authService = authService;
    }

    @GetMapping
    public List<Expense> all(Authentication authentication) {
        String email = (String) authentication.getPrincipal();
        User user = authService.getUserByEmail(email);
        return repository.findByUser(user);
    }

    @PostMapping
    public Expense create(@RequestBody Expense expense, Authentication authentication) {
        String email = (String) authentication.getPrincipal();
        User user = authService.getUserByEmail(email);
        expense.setUser(user);
        if (expense.getType() == null) {
            expense.setType("gasto");
        }
        return repository.save(expense);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Expense> update(@PathVariable Long id, @RequestBody Expense expense, Authentication authentication) {
        String email = (String) authentication.getPrincipal();
        User user = authService.getUserByEmail(email);
        
        Optional<Expense> existing = repository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Expense current = existing.get();
        if (!current.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        current.setDescription(expense.getDescription());
        current.setValue(expense.getValue());
        current.setMonth(expense.getMonth());
        current.setYear(expense.getYear());
        current.setType(expense.getType());
        repository.save(current);
        return ResponseEntity.ok(current);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        String email = (String) authentication.getPrincipal();
        User user = authService.getUserByEmail(email);
        
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        Expense expense = repository.findById(id).get();
        if (!expense.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}

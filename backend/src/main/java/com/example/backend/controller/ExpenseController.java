package com.example.backend.controller;

import com.example.backend.model.Expense;
import com.example.backend.repository.ExpenseRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/expenses")
@CrossOrigin(origins = "http://localhost:5173")
public class ExpenseController {

    private final ExpenseRepository repository;

    public ExpenseController(ExpenseRepository repository) {
        this.repository = repository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initData() {
        if (repository.count() == 0) {
            int y = java.time.LocalDate.now().getYear();
            repository.save(new Expense(null, "Mercado", 350.0, "Janeiro", y));
            repository.save(new Expense(null, "Internet", 120.0, "Fevereiro", y));
        }
    }

    @GetMapping
    public List<Expense> all() {
        return repository.findAll();
    }

    @PostMapping
    public Expense create(@RequestBody Expense expense) {
        return repository.save(expense);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Expense> update(@PathVariable Long id, @RequestBody Expense expense) {
        Optional<Expense> existing = repository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Expense current = existing.get();
        current.setDescription(expense.getDescription());
        current.setValue(expense.getValue());
        current.setMonth(expense.getMonth());
        repository.save(current);
        return ResponseEntity.ok(current);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}

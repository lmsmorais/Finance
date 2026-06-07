package com.example.backend.model;

import jakarta.persistence.*;

@Entity
public class Expense {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String description;
    @Column(name = "expense_value", columnDefinition = "double precision")
    private Double value;
    @Column(name = "expense_month")
    private String month;
    @Column(name = "expense_year")
    private Integer year;
    @Column(name = "expense_type")
    private String type;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public Expense() {}
    public Expense(Long id, String description, Double value, String month, Integer year) {
        this.id = id;
        this.description = description;
        this.value = value;
        this.month = month;
        this.year = year;
        this.type = "gasto";
    }

    public Expense(Long id, String description, Double value, String month, Integer year, User user) {
        this.id = id;
        this.description = description;
        this.value = value;
        this.month = month;
        this.year = year;
        this.user = user;
        this.type = "gasto";
    }

    public Expense(Long id, String description, Double value, String month, Integer year, String type, User user) {
        this.id = id;
        this.description = description;
        this.value = value;
        this.month = month;
        this.year = year;
        this.type = type;
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getValue() {
        return value;
    }

    public void setValue(Double value) {
        this.value = value;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}

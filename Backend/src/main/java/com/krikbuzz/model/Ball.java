package com.krikbuzz.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="balls", uniqueConstraints=@UniqueConstraint(columnNames={"matchId","seq"}))
public class Ball {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
    @Column(nullable=false) public String matchId;
    @Column(nullable=false) public long seq;
    public int innings = 1;
    public int overNumber;
    public int ballInOver;
    public int batterRuns;
    public int extraRuns;
    public String extraType = "NONE";
    public boolean wicket;
    public boolean legal = true;
    public String batter;
    public String bowler;
    @Column(length=500) public String commentary;
    public Instant createdAt = Instant.now();
    public int totalRuns() { return batterRuns + extraRuns; }
}
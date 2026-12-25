package com.krikbuzz.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="predictions", uniqueConstraints=@UniqueConstraint(columnNames={"matchId","userEmail","innings","overNumber"}))
public class Prediction {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
    public String matchId;
    public String userEmail;
    public int innings;
    public int overNumber;
    public String bucket;
    public Integer points;
    public Instant createdAt = Instant.now();
}
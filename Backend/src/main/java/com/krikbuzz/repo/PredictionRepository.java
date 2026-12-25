package com.krikbuzz.repo;
import com.krikbuzz.model.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface PredictionRepository extends JpaRepository<Prediction,Long> {
 boolean existsByMatchIdAndUserEmailAndInningsAndOverNumber(String m,String u,int i,int o);
 List<Prediction> findByMatchIdAndInningsAndOverNumber(String m,int i,int o);
 List<Prediction> findByMatchId(String m);
}
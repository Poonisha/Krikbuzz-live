package com.krikbuzz.repo;
import com.krikbuzz.model.Ball;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;
public interface BallRepository extends JpaRepository<Ball,Long> {
 List<Ball> findByMatchIdAndSeqGreaterThanOrderBySeqAsc(String matchId,long seq);
 Optional<Ball> findTopByMatchIdOrderBySeqDesc(String matchId);
 List<Ball> findByMatchIdOrderBySeqAsc(String matchId);
 @Query("select coalesce(max(b.seq),0) from Ball b where b.matchId=:m") long maxSeq(@Param("m") String matchId);
}
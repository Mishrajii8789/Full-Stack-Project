package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;

@Entity
@Table(name = "verification_answer")
public class VerificationAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "claim_id", nullable = false)
    private Claim claim;

    @Column(nullable = false)
    private String questionKey;   // e.g. "brand", "color", "unique_marks"

    @Column(nullable = false, length = 500)
    private String questionText;  // e.g. "What is the brand of the item?"

    @Column(length = 1000)
    private String answer;

    public VerificationAnswer() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Claim getClaim() { return claim; }
    public void setClaim(Claim claim) { this.claim = claim; }

    public String getQuestionKey() { return questionKey; }
    public void setQuestionKey(String questionKey) { this.questionKey = questionKey; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }
}

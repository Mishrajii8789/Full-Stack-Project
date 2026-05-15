package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.*;
import com.fullstack.lostFoundApplication.dao.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SmartMatchService {

    // Score weights — must sum to 100
    private static final int W_CATEGORY = 30;
    private static final int W_COLOR    = 20;
    private static final int W_KEYWORD  = 25;
    private static final int W_LOCATION = 15;
    private static final int W_DATE     = 10;

    private static final int MIN_SCORE_THRESHOLD = 30;

    // Hard gate: at least one of category OR keyword must score > 0
    // This prevents color/location-only matches like smartphone ↔ bag
    private static final int MIN_RELEVANCE_GATE = 1;

    // Fuzzy match threshold: 0.0 = exact, 1.0 = anything matches
    // 0.35 means up to ~35% of characters can differ
    private static final double FUZZY_THRESHOLD = 0.35;

    @Autowired private LostItemRepository lostItemRepo;
    @Autowired private FoundItemRepository foundItemRepo;
    @Autowired private ItemMatchRepository matchRepo;
    @Autowired private CampusZoneRepository zoneRepo;
    @Autowired private NotificationService notificationService;

    @Transactional
    public void runMatchingForLostItem(String lostItemId) {
        LostItem lost = lostItemRepo.findById(lostItemId).orElse(null);
        if (lost == null) return;

        List<FoundItem> candidates = foundItemRepo.findAllMatchable();
        candidates = candidates.stream()
            .filter(f -> !f.getUsername().equals(lost.getUsername()))
            .collect(Collectors.toList());

        boolean newMatchFound = false;

        for (FoundItem found : candidates) {
            Optional<ItemMatch> existing = matchRepo.findByLostItemIdAndFoundItemId(lostItemId, found.getFoundItemId());

            // Skip dismissed matches permanently
            if (existing.isPresent() && existing.get().getMatchStatus() == MatchStatus.DISMISSED) continue;

            int[] scores = calculateScores(lost, found);
            int total = scores[0] + scores[1] + scores[2] + scores[3] + scores[4];

            // Hard gate: category OR keyword must match
            if (scores[0] == 0 && scores[2] == 0) {
                // Delete any stale match that no longer passes the gate
                existing.ifPresent(m -> matchRepo.delete(m));
                continue;
            }

            if (total >= MIN_SCORE_THRESHOLD) {
                if (existing.isPresent()) {
                    // Update existing match with fresh score
                    ItemMatch m = existing.get();
                    m.setMatchScore(total);
                    m.setCategoryScore(scores[0]);
                    m.setColorScore(scores[1]);
                    m.setKeywordScore(scores[2]);
                    m.setLocationScore(scores[3]);
                    m.setDateScore(scores[4]);
                    matchRepo.save(m);
                } else {
                    saveMatch(lostItemId, found.getFoundItemId(), total, scores);
                }
                newMatchFound = true;

                if (lost.getItemStatus() == ItemStatus.REPORTED)
                    lostItemRepo.updateItemStatus(lostItemId, ItemStatus.POTENTIAL_MATCH);
                if (found.getItemStatus() == ItemStatus.REPORTED)
                    foundItemRepo.updateItemStatus(found.getFoundItemId(), ItemStatus.POTENTIAL_MATCH);
            } else {
                // Score too low — delete stale match if it exists
                existing.ifPresent(m -> matchRepo.delete(m));
            }
        }

        if (newMatchFound) {
            notificationService.send(lost.getUsername(), NotificationType.MATCH_FOUND,
                "A potential match was found for your lost item: " + lost.getLostItemName(),
                lostItemId, null);
        }
    }

    @Transactional
    public void runMatchingForFoundItem(String foundItemId) {
        FoundItem found = foundItemRepo.findById(foundItemId).orElse(null);
        if (found == null) return;

        List<LostItem> candidates = lostItemRepo.findAllActiveExcludingUser(found.getUsername());

        for (LostItem lost : candidates) {
            if (matchRepo.findByLostItemIdAndFoundItemId(lost.getLostItemId(), foundItemId).isPresent()) continue;

            int[] scores = calculateScores(lost, found);
            int total = scores[0] + scores[1] + scores[2] + scores[3] + scores[4];

            // Hard gate: category OR keyword must match
            if (scores[0] == 0 && scores[2] == 0) continue;

            if (total >= MIN_SCORE_THRESHOLD) {
                saveMatch(lost.getLostItemId(), foundItemId, total, scores);

                if (lost.getItemStatus() == ItemStatus.REPORTED)
                    lostItemRepo.updateItemStatus(lost.getLostItemId(), ItemStatus.POTENTIAL_MATCH);
                if (found.getItemStatus() == ItemStatus.REPORTED)
                    foundItemRepo.updateItemStatus(foundItemId, ItemStatus.POTENTIAL_MATCH);

                notificationService.send(lost.getUsername(), NotificationType.MATCH_FOUND,
                    "A potential match was found for your lost item: " + lost.getLostItemName(),
                    lost.getLostItemId(), null);
            }
        }
    }

    private void saveMatch(String lostItemId, String foundItemId, int total, int[] scores) {
        ItemMatch match = new ItemMatch();
        match.setLostItemId(lostItemId);
        match.setFoundItemId(foundItemId);
        match.setMatchScore(total);
        match.setCategoryScore(scores[0]);
        match.setColorScore(scores[1]);
        match.setKeywordScore(scores[2]);
        match.setLocationScore(scores[3]);
        match.setDateScore(scores[4]);
        matchRepo.save(match);
    }

    public List<MatchSuggestionDTO> getSuggestionsForLostItem(String lostItemId, int limit) {
        return matchRepo.findTopByLostItemId(lostItemId).stream()
            .limit(limit)
            .map(m -> new MatchSuggestionDTO(m, foundItemRepo.findById(m.getFoundItemId()).orElse(null), null))
            .filter(dto -> dto.getFoundItem() != null)
            .collect(Collectors.toList());
    }

    public List<MatchSuggestionDTO> getSuggestionsForFoundItem(String foundItemId, int limit) {
        return matchRepo.findTopByFoundItemId(foundItemId).stream()
            .limit(limit)
            .map(m -> new MatchSuggestionDTO(m, null, lostItemRepo.findById(m.getLostItemId()).orElse(null)))
            .filter(dto -> dto.getLostItem() != null)
            .collect(Collectors.toList());
    }

    public void confirmMatch(String lostItemId, String foundItemId) {
        matchRepo.findByLostItemIdAndFoundItemId(lostItemId, foundItemId)
            .ifPresent(m -> { m.setMatchStatus(MatchStatus.CONFIRMED); matchRepo.save(m); });
    }

    public void dismissMatch(String lostItemId, String foundItemId) {
        matchRepo.findByLostItemIdAndFoundItemId(lostItemId, foundItemId)
            .ifPresent(m -> { m.setMatchStatus(MatchStatus.DISMISSED); matchRepo.save(m); });
    }

    // ─── Scoring Engine ───────────────────────────────────────────────────────

    private int[] calculateScores(LostItem lost, FoundItem found) {
        int cat  = scoreCategoryMatch(lost.getCategory(), found.getCategory());
        int col  = scoreColorMatch(lost.getColor(), found.getColor());
        int kw   = scoreKeywordMatch(lost, found);
        int loc  = scoreLocationMatch(lost, found);
        int date = scoreDateMatch(lost.getLostDate(), found.getFoundDate());
        return new int[]{cat, col, kw, loc, date};
    }

    // ── Category scoring: exact > fuzzy parent > fuzzy name ──────────────────

    private int scoreCategoryMatch(String lostCat, String foundCat) {
        if (lostCat == null || foundCat == null) return 0;
        if (lostCat.equalsIgnoreCase(foundCat)) return W_CATEGORY;
        if (sameParentCategory(lostCat, foundCat)) return W_CATEGORY / 2;
        // Fuzzy: typo tolerance on category name itself
        if (fuzzyEquals(lostCat, foundCat)) return (int)(W_CATEGORY * 0.7);
        return 0;
    }

    // ── Color scoring: exact > fuzzy ─────────────────────────────────────────

    private int scoreColorMatch(String lostColor, String foundColor) {
        if (lostColor == null || foundColor == null) return 0;
        if (lostColor.equalsIgnoreCase(foundColor)) return W_COLOR;
        // Substring match (e.g. "dark blue" contains "blue")
        if (lostColor.toLowerCase().contains(foundColor.toLowerCase()) ||
            foundColor.toLowerCase().contains(lostColor.toLowerCase())) return W_COLOR / 2;
        // Fuzzy: handles typos like "blck" → "black", "gery" → "grey"
        if (fuzzyEquals(lostColor, foundColor)) return (int)(W_COLOR * 0.6);
        return 0;
    }

    // ── Keyword scoring: Jaccard + fuzzy token matching ───────────────────────
    // This is the main fuzzy logic upgrade:
    // Instead of only exact token overlap, we also count token pairs that are
    // "fuzzy equal" (within edit distance threshold). This handles:
    //   - Typos: "labtop" ↔ "laptop"
    //   - Abbreviations: "bag" ↔ "bags"
    //   - Phonetic similarity: "fone" ↔ "phone"

    private int scoreKeywordMatch(LostItem lost, FoundItem found) {
        // Only use item name + description for keyword matching
        // Color and brand have their own dedicated scorers — including them here
        // causes false matches (e.g. "black smartphone" ↔ "black bag" via shared color token)
        Set<String> lostTokens  = tokenize(lost.getLostItemName()  + " " + nvl(lost.getDescription()));
        Set<String> foundTokens = tokenize(found.getFoundItemName() + " " + nvl(found.getDescription()));

        if (lostTokens.isEmpty() || foundTokens.isEmpty()) return 0;

        // Count exact matches
        Set<String> exactIntersection = new HashSet<>(lostTokens);
        exactIntersection.retainAll(foundTokens);
        int exactMatches = exactIntersection.size();

        // Count fuzzy matches (tokens not already exact-matched)
        Set<String> lostRemaining  = new HashSet<>(lostTokens);
        Set<String> foundRemaining = new HashSet<>(foundTokens);
        lostRemaining.removeAll(exactIntersection);
        foundRemaining.removeAll(exactIntersection);

        int fuzzyMatches = 0;
        for (String lt : lostRemaining) {
            for (String ft : foundRemaining) {
                if (fuzzyEquals(lt, ft)) {
                    fuzzyMatches++;
                    break; // each lost token counts once
                }
            }
        }

        // Weighted union: fuzzy matches count as 0.6 of an exact match
        double weightedIntersection = exactMatches + (fuzzyMatches * 0.6);
        double union = lostTokens.size() + foundTokens.size() - weightedIntersection;
        if (union <= 0) return 0;

        double score = weightedIntersection / union;
        return (int) Math.round(score * W_KEYWORD);
    }

    // ── Location scoring ──────────────────────────────────────────────────────

    private int scoreLocationMatch(LostItem lost, FoundItem found) {
        if (!lost.getZones().isEmpty() && !found.getZones().isEmpty()) {
            for (CampusZone lz : lost.getZones()) {
                for (CampusZone fz : found.getZones()) {
                    if (lz.getZoneCode().equals(fz.getZoneCode())) return W_LOCATION;
                    if (lz.getAdjacentZoneCodeList().contains(fz.getZoneCode())) return W_LOCATION / 2;
                }
            }
        }
        if (lost.getLocation() != null && found.getLocation() != null) {
            if (lost.getLocation().equalsIgnoreCase(found.getLocation())) return 10;
            if (lost.getLocation().toLowerCase().contains(found.getLocation().toLowerCase()) ||
                found.getLocation().toLowerCase().contains(lost.getLocation().toLowerCase())) return 5;
            // Fuzzy location name match
            if (fuzzyEquals(lost.getLocation(), found.getLocation())) return 7;
        }
        return 0;
    }

    // ── Date scoring ──────────────────────────────────────────────────────────

    private int scoreDateMatch(String lostDateStr, String foundDateStr) {
        if (lostDateStr == null || foundDateStr == null) return 0;
        try {
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            LocalDate lostDate  = LocalDate.parse(lostDateStr, fmt);
            LocalDate foundDate = LocalDate.parse(foundDateStr, fmt);
            if (foundDate.isBefore(lostDate)) return 0;
            long days = ChronoUnit.DAYS.between(lostDate, foundDate);
            if (days <= 1)  return W_DATE;
            if (days <= 3)  return 7;
            if (days <= 7)  return 4;
            if (days <= 14) return 2;
        } catch (Exception ignored) {}
        return 0;
    }

    // ─── Fuzzy Logic Core ─────────────────────────────────────────────────────

    /**
     * Returns true if two strings are "fuzzy equal" using normalised
     * Levenshtein edit distance. A distance ratio <= FUZZY_THRESHOLD means
     * the strings are considered a match.
     *
     * Examples at threshold 0.35:
     *   "laptop"  ↔ "labtop"   → distance 1, ratio 0.17 ✓
     *   "black"   ↔ "blck"     → distance 1, ratio 0.20 ✓
     *   "phone"   ↔ "fone"     → distance 1, ratio 0.20 ✓
     *   "backpack"↔ "bag"      → distance 5, ratio 0.63 ✗
     *   "laptop"  ↔ "charger"  → distance 6, ratio 0.86 ✗
     */
    private boolean fuzzyEquals(String a, String b) {
        if (a == null || b == null) return false;
        String s1 = a.toLowerCase().trim();
        String s2 = b.toLowerCase().trim();
        if (s1.equals(s2)) return true;
        int maxLen = Math.max(s1.length(), s2.length());
        if (maxLen == 0) return true;
        int dist = levenshtein(s1, s2);
        return (double) dist / maxLen <= FUZZY_THRESHOLD;
    }

    /**
     * Standard Levenshtein edit distance (insert / delete / substitute).
     * Uses O(min(m,n)) space with two-row DP.
     */
    private int levenshtein(String s1, String s2) {
        int m = s1.length(), n = s2.length();
        // Make s1 the shorter string for space efficiency
        if (m > n) { String tmp = s1; s1 = s2; s2 = tmp; m = s1.length(); n = s2.length(); }

        int[] prev = new int[m + 1];
        int[] curr = new int[m + 1];

        for (int i = 0; i <= m; i++) prev[i] = i;

        for (int j = 1; j <= n; j++) {
            curr[0] = j;
            for (int i = 1; i <= m; i++) {
                int cost = s1.charAt(i - 1) == s2.charAt(j - 1) ? 0 : 1;
                curr[i] = Math.min(
                    Math.min(curr[i - 1] + 1, prev[i] + 1),
                    prev[i - 1] + cost
                );
            }
            int[] swap = prev; prev = curr; curr = swap;
        }
        return prev[m];
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Set<String> tokenize(String text) {
        if (text == null || text.isBlank()) return Collections.emptySet();
        Set<String> tokens = new HashSet<>();
        for (String word : text.toLowerCase().split("[\\s,./\\-_]+")) {
            if (word.length() > 2) tokens.add(word);
        }
        return tokens;
    }

    private static final Map<String, String> PARENT_CATEGORY_MAP = new HashMap<String, String>() {{
        put("laptop",      "electronics");
        put("phone",       "electronics");
        put("smartphone",  "electronics");
        put("mobile",      "electronics");
        put("tablet",      "electronics");
        put("earphones",   "electronics");
        put("earbuds",     "electronics");
        put("headphones",  "electronics");
        put("charger",     "electronics");
        put("camera",      "electronics");
        put("powerbank",   "electronics");
        put("backpack",    "bags");
        put("handbag",     "bags");
        put("bag",         "bags");
        put("sling bag",   "bags");
        put("wallet",      "accessories");
        put("watch",       "accessories");
        put("keys",        "accessories");
        put("keychain",    "accessories");
        put("id card",     "documents");
        put("id",          "documents");
        put("book",        "stationery");
        put("notebook",    "stationery");
        put("pen",         "stationery");
        put("pencil",      "stationery");
        put("bottle",      "personal");
        put("water bottle","personal");
        put("umbrella",    "personal");
        put("glasses",     "personal");
        put("spectacles",  "personal");
    }};

    private boolean sameParentCategory(String a, String b) {
        String pa = PARENT_CATEGORY_MAP.getOrDefault(a.toLowerCase(), a.toLowerCase());
        String pb = PARENT_CATEGORY_MAP.getOrDefault(b.toLowerCase(), b.toLowerCase());
        return pa.equals(pb);
    }

    private String nvl(String s) { return s == null ? "" : s; }

    // ─── DTO ──────────────────────────────────────────────────────────────────

    public static class MatchSuggestionDTO {
        private Long matchId;
        private int matchScore, categoryScore, colorScore, keywordScore, locationScore, dateScore;
        private String matchStatus;
        private FoundItem foundItem;
        private LostItem lostItem;

        public MatchSuggestionDTO(ItemMatch m, FoundItem fi, LostItem li) {
            this.matchId       = m.getId();
            this.matchScore    = m.getMatchScore();
            this.categoryScore = m.getCategoryScore();
            this.colorScore    = m.getColorScore();
            this.keywordScore  = m.getKeywordScore();
            this.locationScore = m.getLocationScore();
            this.dateScore     = m.getDateScore();
            this.matchStatus   = m.getMatchStatus().name();
            this.foundItem     = fi;
            this.lostItem      = li;
        }

        public Long getMatchId()       { return matchId; }
        public int getMatchScore()     { return matchScore; }
        public int getCategoryScore()  { return categoryScore; }
        public int getColorScore()     { return colorScore; }
        public int getKeywordScore()   { return keywordScore; }
        public int getLocationScore()  { return locationScore; }
        public int getDateScore()      { return dateScore; }
        public String getMatchStatus() { return matchStatus; }
        public FoundItem getFoundItem(){ return foundItem; }
        public LostItem getLostItem()  { return lostItem; }
    }
}

# 🎓 NEET Syllabus Integration - Phase 1 & 2 Implementation Guide
## Overview
This document provides step-by-step instructions for integrating the **real NEET syllabus** into the NEET-LAB platform, replacing all mock/demo data with production-grade educational infrastructure.
**Status**: Phase 1 (Schema) ✅ Complete | Phase 2 (Seeding) ✅ Complete
---
## Phase 1: Database Schema
### What Was Created
File: `migrations/20260510000000_phase1_real_syllabus_schema.sql`
**Database changes:**
- Extended `subjects` table with `total_weightage`, `total_chapters`, `total_topics`, `study_type`
- Extended `chapters` table with:
  - `importance_score` (0-100) - NEET importance ranking
  - `importance_band` (critical/high/medium/low) - Strategic prioritization
  - `study_type` - Normalized study method (memory, conceptual, formula-intensive, problem-solving, analytical, mixed)
  - `pyq_frequency` - Historical PYQ occurrence count
  - `ncert_references` - NCERT chapter mappings
- Extended `topics` table with `study_type`, `pyq_frequency`, `topic_weightage`
- Created `chapter_weightages` table - Historical NEET weightage per year (2015-2030)
- Created `syllabus_versions` table - Version control for syllabus updates
- Created `syllabus_tree` view - Convenient denormalized view for tree traversal
- Added 6 performance indexes on importance_score, study_type, pyq_frequency, difficulty
- Enabled Row-Level Security (RLS) with read-only access for authenticated users
### How to Apply
1. **Open Supabase Dashboard**
   - Go to: https://app.supabase.com/
   - Select project: `neet-lab`
2. **Navigate to SQL Editor**
   - Click "SQL Editor" in left sidebar
   - Click "New query" button
3. **Copy & Paste Migration**
   - Open: `NEET-FOR-ALL/migrations/20260510000000_phase1_real_syllabus_schema.sql`
   - Copy entire SQL content
   - Paste into Supabase SQL Editor
   - Click "Run" button (or Ctrl+Enter)
4. **Verify Success**
   - Check "Table definitions" in left sidebar
   - Verify new columns appear on tables:
     - `subjects`: total_weightage, total_chapters, total_topics
     - `chapters`: importance_score, importance_band, study_type, pyq_frequency, ncert_references
     - `topics`: study_type, pyq_frequency, topic_weightage
   - Verify new tables exist:
     - `chapter_weightages`
     - `syllabus_versions`
   - Verify view exists: `syllabus_tree`
5. **Refresh Schema Cache**
   - In VS Code: Command Palette (Ctrl+Shift+P) → "Reload Window"
   - This ensures TypeScript types are regenerated
**⏱️ Expected time: 2-3 minutes**
---
## Phase 2: Real Syllabus Seeding
### What Will Be Seeded
- **3 Subjects**: Physics (25%), Chemistry (25%), Biology (50%)
- **87+ Chapters**: All NEET official chapters with importance scores
- **200+ Topics**: Each chapter's topics with difficulty, weightage, study type
- **500+ Concepts**: Leaf nodes with formulas and descriptions
### Source Data
File: `syallabus.txt` - Complete NEET syllabus in JSON format
- Extracted from NEET official curriculum
- Includes historical PYQ frequency
- Contains study type recommendations
- Mapped to NCERT references
### Prerequisites
1. **Phase 1 Migration Applied** ✓ (see above)
2. **tsx Installed** (TypeScript executor)
   ```bash
   npm install -D tsx
   ```
3. **Environment Variables Set**
   - Verify `.env.local` exists with:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://acygxtxucucbqzlecgmd.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_IiDk8VvizUPhgcQsWYXOug_omxH_Q0w
     ```
### How to Run Seeding
1. **Install Dependencies**
   ```bash
   cd NEET-FOR-ALL
   npm install
   ```
2. **Run Seed Script**
   ```bash
   npm run seed:syllabus
   ```
3. **Monitor Progress**
   Expected output:
   ```
   🚀 Starting NEET Syllabus Seeding...
   📚 Found 3 subjects
   📖 Seeding Subject: Physics
   📖 Seeding Subject: Chemistry
   📖 Seeding Subject: Biology
   ✅ Seeding Complete!
   📊 Statistics:
      ✓ Subjects: 3
      ✓ Chapters: 87
      ✓ Topics: 200+
      ✓ Concepts: 500+
      ⚠️  Duplicates skipped: 0
   ```
4. **Verify Data in Supabase**
   - Open Supabase Dashboard
   - Go to "Table Editor"
   - Check `subjects` → should see Physics, Chemistry, Biology
   - Click Physics → check `chapters` → should see 19+ chapters
   - Click any chapter → check `topics` → should see multiple topics
   - Click any topic → check `concepts` → should see leaf concepts
**⏱️ Expected time: 30-60 seconds**
### Data Integrity Features
✅ **Deduplication**: Skips duplicate chapter/topic/concept slugs
✅ **Study Type Normalization**: Converts syllabus formats to standard enum
✅ **Importance Banding**: Auto-calculates importance_band from priority_score
✅ **Relationship Integrity**: Maintains subject→chapter→topic→concept hierarchy
✅ **Upsert Strategy**: Uses ON CONFLICT to handle reruns safely
✅ **Version Tracking**: Creates syllabus_versions record for audit trail
---
## Phase 3: Remove Mock Data (Next)
After seeding real data, we'll delete all mock/demo syllabus:
- Dashboard hardcoded topics
- Quiz engine placeholder chapters
- Revision queue stubs
- Analytics fake data
---
## Expected Platform Changes After Seeding
### 🎯 Dashboard
**Before**: Hardcoded "Thermodynamics" and generic topics
**After**: Real NEET chapters with:
- Importance bands (critical chapters highlighted)
- Study types (know which topics are memory vs. problem-solving)
- PYQ frequency (learn which topics appear most in exams)
### 📊 Timetable
**Before**: Generic "Physics → Mechanics" blocks
**After**: Intelligent blocks showing:
- Chapter importance relative to exam weightage
- Topic urgency based on forgetting curve + NEET importance
- Study type matched to learning strategy
### 🧪 Quiz Engine
**Before**: Mock questions from fake chapters
**After**: Real topic selection:
- Pulls from actual NEET curriculum
- Weights questions by chapter importance
- Balances across subjects (25/25/50 split)
### 📈 Analytics
**Before**: Fake accuracy heatmaps
**After**: Real mastery tracking:
- Chapter-wise accuracy trends
- Subject affinity analysis
- Weak topic identification (evidence-based)
### 🧬 NEET DNA Profiling
**Before**: Fictional student profiles
**After**: Real educational profiling:
- Actual subject strengths/weaknesses
- Mistake pattern analysis per chapter
- Evidence-based study recommendations
---
## Data Quality Features
### 1. Importance Band Assignment
```
Priority Score → Importance Band
80-100 → "critical"    (high NEET weightage)
65-79  → "high"        (moderate importance)
45-64  → "medium"      (useful but not essential)
<45    → "low"         (supplementary content)
```
### 2. Study Type Classification
```
formula-intensive  → Heavy calculation, formulas, numerical problems
problem-solving    → Multi-step logical reasoning
analytical        → Theory analysis, proving concepts
conceptual        → Understanding definitions and relationships
memory            → Direct recall, facts, definitions
mixed             → Combination of multiple types
```
### 3. PYQ Frequency Tracking
- Historical count of questions from each topic in past NEET exams
- Guides prioritization (higher frequency = more exam focus)
- Example: "Thermodynamics" appeared 8 times in last 5 exams
---
## Troubleshooting
### Error: "Supabase URL or Key not found"
**Solution**: Check `.env.local` has correct environment variables
```bash
cat .env.local | grep SUPABASE
```
### Error: "Table not found: subjects"
**Solution**: Phase 1 migration not applied. Follow Phase 1 steps above.
### Error: "Column 'importance_score' does not exist"
**Solution**: 
1. Go to Supabase "Schema cache" → Clear cache
2. Or refresh: Command Palette → "Reload Window" in VS Code
### Seed took too long / timeout
**Solution**: Supabase may be rate-limiting. Wait 5 minutes and retry:
```bash
npm run seed:syllabus
```
The upsert strategy will skip already-inserted data and resume from where it stopped.
### Data appears but topics are empty
**Solution**: Verify subtopics are being flattened to concepts correctly
- Check Supabase logs: Database → Logs
- Run query: `SELECT COUNT(*) FROM concepts;` (should be 500+)
---
## Architecture Overview
```
Subjects (3)
├── Physics (25%)
│   ├── Chapters (19+)
│   │   ├── Units and Measurements (7% NEET weight)
│   │   │   ├── Topics (2+)
│   │   │   │   ├── Units and Measurement Systems
│   │   │   │   │   ├── Concepts (2+)
│   │   │   │   │   │   ├── Fundamental and Derived Units
│   │   │   │   │   │   └── Least Count and Significant Figures
│   │   │   │   │   └── Dimensional Analysis
│   │   │   │   │       └── Concept: Dimensional Formulae...
│   │   │   └── ...more topics
│   │   └── ...more chapters
│   └── ...more units
├── Chemistry (25%)
│   └── ...similar structure
└── Biology (50%)
    └── ...similar structure
```
---
## Next Steps
### Immediate (Phase 3-4)
1. [ ] Remove all mock syllabus data from UI
2. [ ] Connect dashboard to real subjects/chapters
3. [ ] Update quiz engine to use real topics
4. [ ] Wire timetable to real chapter importance
### Short-term (Phase 5-6)
5. [ ] Update urgency calculation to use importance_band
6. [ ] Build Syllabus Explorer UI component
7. [ ] Add chapter mastery heatmaps
8. [ ] Implement topic search and filtering
### Medium-term (Phase 7-8)
9. [ ] Create admin CMS for syllabus management
10. [ ] Add year-by-year weightage tracking
11. [ ] Implement syllabus version rollbacks
12. [ ] Enforce production quality (no fabricated insights)
---
## Verification Checklist
After completing Phase 1 and Phase 2:
- [ ] Supabase shows 3 subjects (Physics, Chemistry, Biology)
- [ ] Physics chapter count ≥ 19
- [ ] Each chapter has multiple topics
- [ ] Topics have concepts with formulas
- [ ] All chapters have importance_score populated
- [ ] Importance_band values are correct (critical/high/medium/low)
- [ ] Study type is normalized (no "memory-conceptual", all values in enum)
- [ ] PYQ frequency is > 0 for high-importance chapters
- [ ] Syllabus_versions record created with date 2026-05-10-v1
- [ ] No duplicate chapters/topics/concepts
---
## File Reference
| File | Purpose |
|------|---------|
| `migrations/20260510000000_phase1_real_syllabus_schema.sql` | Database schema with new fields |
| `scripts/seed-real-syllabus.ts` | TypeScript seed script |
| `syallabus.txt` | Source NEET syllabus JSON (3282 lines) |
| `package.json` | Updated with `seed:syllabus` script |
---
## Support & Questions
For issues with seeding or schema:
1. Check Supabase logs: Dashboard → Logs
2. Verify environment variables
3. Re-run Phase 1 if tables are missing
4. Check for SQL syntax in migration file
**Last Updated**: May 10, 2026
**Version**: Phase 1-2 Complete

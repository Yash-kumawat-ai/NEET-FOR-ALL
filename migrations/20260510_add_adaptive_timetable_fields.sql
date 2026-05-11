-- Add fields to support true adaptive timetable engine
-- Includes priority reasoning, expected impact, revision strategy, and confidence tracking

ALTER TABLE study_blocks
ADD COLUMN IF NOT EXISTS priority_reason TEXT,
ADD COLUMN IF NOT EXISTS expected_impact TEXT,
ADD COLUMN IF NOT EXISTS revision_type TEXT CHECK (revision_type IN ('active_recall', 'cloze_review', 'diamond_review', 'full_revision', 'ncert_rapid_recall', 'question_practice')),
ADD COLUMN IF NOT EXISTS mastery_target SMALLINT CHECK (mastery_target BETWEEN 0 AND 100),
ADD COLUMN IF NOT EXISTS urgency_score SMALLINT CHECK (urgency_score BETWEEN 0 AND 100),
ADD COLUMN IF NOT EXISTS confidence_trend TEXT CHECK (confidence_trend IN ('stable', 'improving', 'declining')),
ADD COLUMN IF NOT EXISTS recovery_block BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS burnout_indicator BOOLEAN DEFAULT false;

-- Index on urgency and recovery for quick adaptive filtering
CREATE INDEX IF NOT EXISTS idx_study_blocks_urgency ON study_blocks(user_id, urgency_score DESC) WHERE completed = false;
CREATE INDEX IF NOT EXISTS idx_study_blocks_recovery ON study_blocks(user_id, recovery_block) WHERE completed = false;

-- Comment documenting the fields
COMMENT ON TABLE study_blocks IS 'Adaptive study blocks with intelligence-layer integration';
COMMENT ON COLUMN study_blocks.priority_reason IS 'Human-readable reason why this block is scheduled now (e.g., "High urgency + declining retention")';
COMMENT ON COLUMN study_blocks.expected_impact IS 'Expected learning outcome (e.g., "Boost mastery from 45% to 60%")';
COMMENT ON COLUMN study_blocks.revision_type IS 'Specific revision strategy (active recall, cloze, etc.)';
COMMENT ON COLUMN study_blocks.mastery_target IS 'Target mastery % for this topic after block completion';
COMMENT ON COLUMN study_blocks.urgency_score IS '0-100 urgency score from intelligence layer';
COMMENT ON COLUMN study_blocks.confidence_trend IS 'Is confidence stable, improving, or declining on this topic?';
COMMENT ON COLUMN study_blocks.recovery_block IS 'True if this is a low-cognitive-load recovery block to avoid burnout';
COMMENT ON COLUMN study_blocks.burnout_indicator IS 'True if user showing signs of burnout; block designed to be restorative';

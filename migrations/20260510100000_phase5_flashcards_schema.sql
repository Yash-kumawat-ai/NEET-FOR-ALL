-- Phase 5: Flashcard System with Spaced Repetition (SM-2)
-- ==========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- Table: flashcard_decks
-- =====================================================
CREATE TABLE IF NOT EXISTS flashcard_decks (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name          TEXT        NOT NULL,
    subject_id    UUID        REFERENCES subjects(id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE flashcard_decks IS 'User-created flashcard decks, optionally tied to a subject';

-- =====================================================
-- Table: flashcards
-- =====================================================
CREATE TABLE IF NOT EXISTS flashcards (
    id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    deck_id      UUID        NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
    front        TEXT        NOT NULL,
    back         TEXT        NOT NULL,
    image_url    TEXT,
    source_type  TEXT        NOT NULL DEFAULT 'custom' CHECK (source_type IN ('ncert_cloze', 'diamond', 'custom')),
    topic_id     UUID        REFERENCES topics(id) ON DELETE SET NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE flashcards IS 'Individual flashcards within a deck';

-- =====================================================
-- Table: flashcard_reviews
-- =====================================================
CREATE TABLE IF NOT EXISTS flashcard_reviews (
    id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    flashcard_id      UUID        NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
    ease_factor       FLOAT       NOT NULL DEFAULT 2.5,
    interval_days     INTEGER     NOT NULL DEFAULT 1,
    repetitions       INTEGER     NOT NULL DEFAULT 0,
    next_review_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_reviewed_at  TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, flashcard_id)
);

COMMENT ON TABLE flashcard_reviews IS 'Per-user SM-2 spaced repetition review data for each flashcard';

-- =====================================================
-- Indexes
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_flashcard_decks_user_id ON flashcard_decks(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_decks_subject_id ON flashcard_decks(subject_id);

CREATE INDEX IF NOT EXISTS idx_flashcards_deck_id ON flashcards(deck_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_topic_id ON flashcards(topic_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_source_type ON flashcards(source_type);

CREATE INDEX IF NOT EXISTS idx_flashcard_reviews_user_id ON flashcard_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_reviews_flashcard_id ON flashcard_reviews(flashcard_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_reviews_next_review_at ON flashcard_reviews(next_review_at);
CREATE INDEX IF NOT EXISTS idx_flashcard_reviews_user_due ON flashcard_reviews(user_id, next_review_at);

-- =====================================================
-- RLS Policies
-- =====================================================
ALTER TABLE flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_reviews ENABLE ROW LEVEL SECURITY;

-- flashcard_decks: users see only their own decks
CREATE POLICY "flashcard_decks_select" ON flashcard_decks
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "flashcard_decks_insert" ON flashcard_decks
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "flashcard_decks_update" ON flashcard_decks
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "flashcard_decks_delete" ON flashcard_decks
    FOR DELETE USING (auth.uid() = user_id);

-- flashcards: users see cards in decks they own
CREATE POLICY "flashcards_select" ON flashcards
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM flashcard_decks
            WHERE id = flashcards.deck_id
            AND user_id = auth.uid()
        )
    );
CREATE POLICY "flashcards_insert" ON flashcards
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM flashcard_decks
            WHERE id = flashcards.deck_id
            AND user_id = auth.uid()
        )
    );
CREATE POLICY "flashcards_update" ON flashcards
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM flashcard_decks
            WHERE id = flashcards.deck_id
            AND user_id = auth.uid()
        )
    );
CREATE POLICY "flashcards_delete" ON flashcards
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM flashcard_decks
            WHERE id = flashcards.deck_id
            AND user_id = auth.uid()
        )
    );

-- flashcard_reviews: users see/manipulate only their own reviews
CREATE POLICY "flashcard_reviews_select" ON flashcard_reviews
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "flashcard_reviews_insert" ON flashcard_reviews
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "flashcard_reviews_update" ON flashcard_reviews
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "flashcard_reviews_delete" ON flashcard_reviews
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- Updated_at trigger
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_flashcard_decks_updated_at
    BEFORE UPDATE ON flashcard_decks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_flashcards_updated_at
    BEFORE UPDATE ON flashcards
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

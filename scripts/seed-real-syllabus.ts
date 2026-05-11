import "dotenv/config";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// Load .env.local explicitly
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

interface Concept {
  id?: string;
  name: string;
  slug?: string;
  description?: string;
  formula?: string;
}
interface Subtopic {
  id?: string;
  name: string;
  slug?: string;
  concepts?: Concept[];
}
interface Topic {
  name: string;
  slug?: string;
  topic_weightage?: number;
  difficulty?: number;
  study_type?: string;
  estimated_study_minutes?: number;
  pyq_frequency?: number;
  subtopics?: Subtopic[];
}
interface Chapter {
  id: string;
  name: string;
  slug: string;
  class_level: number;
  chapter_weightage?: number;
  estimated_questions: number;
  priority_score: number;
  difficulty: number;
  study_type: string;
  ncert_references: string[];
  topics: Array<Topic | string>;
}
interface Unit {
  id: string;
  name: string;
  slug: string;
  chapters: Chapter[];
}
interface Subject {
  id: string;
  name: string;
  slug: string;
  color: string;
  icon: string;
  total_weightage: number;
  units: Unit[];
}
interface SyllabusData {
  subjects: Subject[];
}
function getImportanceBand(
  priorityScore: number | null | undefined
): string {
  if (priorityScore === null || priorityScore === undefined) return "medium";
  if (priorityScore >= 80) return "critical";
  if (priorityScore >= 65) return "high";
  if (priorityScore >= 45) return "medium";
  return "low";
}
function normalizeStudyType(studyType?: string | null): string {
  const normalized = (studyType || "").toLowerCase();
  if (!normalized) return "mixed";
  // Map multi-word study types to our standard enum
  if (normalized.includes("formula")) return "formula-intensive";
  if (normalized.includes("problem")) return "problem-solving";
  if (normalized.includes("memory")) return "memory";
  if (normalized.includes("conceptual")) return "conceptual";
  if (normalized.includes("analytical")) return "analytical";
  return "mixed";
}
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}
async function seedSyllabus() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL");
    process.exit(1);
  }
  
  if (!supabaseAnonKey && !supabaseServiceKey) {
    console.error("Missing Supabase keys: provide either NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }
  
  // Use service role key if available, otherwise fall back to anon key
  const apiKey = supabaseServiceKey || supabaseAnonKey;

  if (!supabaseUrl || !apiKey) {
    throw new Error("Missing SUPABASE URL or API key in .env.local");
  }

  const supabase = createClient(supabaseUrl, apiKey);
  // Read syallabus.txt from project root
  const syllabusPath = path.join(
    process.cwd(),
    "..",
    "syallabus.txt"
  );
  if (!fs.existsSync(syllabusPath)) {
    console.error(`Syllabus file not found at ${syllabusPath}`);
    process.exit(1);
  }
  const syllabusContent = fs.readFileSync(syllabusPath, "utf-8");
  const jsonContent = syllabusContent.replace(/```json\n?/, "").replace(/```/, "");
  const syllabusData: SyllabusData = JSON.parse(jsonContent);
  console.log("🚀 Starting NEET Syllabus Seeding...");
  console.log(`📚 Found ${syllabusData.subjects.length} subjects`);
  const stats = {
    subjects: 0,
    chapters: 0,
    topics: 0,
    concepts: 0,
    duplicates: 0,
  };
  const seenSlugs = new Set<string>();
  try {
    for (const subject of syllabusData.subjects) {
      console.log(`\n📖 Seeding Subject: ${subject.name}`);
      // Insert subject
      const { data: subjectData, error: subjectError } = await supabase
        .from("subjects")
        .upsert(
          {
            slug: subject.slug,
            name: subject.name,
            color: subject.color,
            icon: subject.icon,
            total_weightage: subject.total_weightage,
            position: 0,
          },
          { onConflict: "slug" }
        )
        .select("id")
        .single();
      if (subjectError) {
        console.error(`❌ Error inserting subject ${subject.name}:`, subjectError);
        continue;
      }
      stats.subjects++;
      const subjectId = subjectData.id;
      const uniqueKey = `${subject.slug}`;
      if (seenSlugs.has(uniqueKey)) {
        stats.duplicates++;
      }
      seenSlugs.add(uniqueKey);
      // Process all units and chapters
      for (const unit of subject.units) {
        for (const chapter of unit.chapters) {
          const chapterSlug = chapter.slug;
          const chapterUniqueKey = `${subject.slug}::${chapterSlug}`;
          // Check for duplicate chapter
          if (seenSlugs.has(chapterUniqueKey)) {
            stats.duplicates++;
            continue;
          }
          seenSlugs.add(chapterUniqueKey);
          // Normalize study type
          const normalizedStudyType = normalizeStudyType(chapter.study_type);
          // Insert chapter
          const { data: chapterData, error: chapterError } = await supabase
            .from("chapters")
            .upsert(
              {
                subject_id: subjectId,
                slug: chapterSlug,
                name: chapter.name,
                class_level: chapter.class_level,
                neet_weightage: chapter.chapter_weightage || 0,
                importance_score: chapter.priority_score || 50,
                importance_band: getImportanceBand(chapter.priority_score),
                study_type: normalizedStudyType,
                pyq_frequency: chapter.estimated_questions * 2, // Estimate based on question count
                estimated_questions: chapter.estimated_questions,
                priority_score: chapter.priority_score,
                ncert_references: chapter.ncert_references || [],
                position: 0,
              },
              { onConflict: "subject_id,slug" }
            )
            .select("id")
            .single();
          if (chapterError) {
            console.error(
              `❌ Error inserting chapter ${chapter.name}:`,
              chapterError
            );
            continue;
          }
          stats.chapters++;
          const chapterId = chapterData.id;
          // Process topics
          const chapterTopics = chapter.topics || [];
          for (const topic of chapterTopics) {
            const topicObj =
              typeof topic === "string"
                ? ({ name: topic } as Topic)
                : (topic as Topic);
            const topicName = topicObj.name?.trim() || "Untitled Topic";
            const topicSlug = topicObj.slug || generateSlug(topicName);
            const topicUniqueKey = `${chapterSlug}::${topicSlug}`;
            // Check for duplicate topic
            if (seenSlugs.has(topicUniqueKey)) {
              stats.duplicates++;
              continue;
            }
            seenSlugs.add(topicUniqueKey);
            const normalizedTopicStudyType = normalizeStudyType(
              topicObj.study_type || chapter.study_type
            );
            const topicWeightage = Number(topicObj.topic_weightage ?? 1);
            const topicDifficulty = Number(topicObj.difficulty ?? chapter.difficulty ?? 2);
            const estimatedMinutes = Number(topicObj.estimated_study_minutes ?? 45);
            const pyqFrequency = Number(topicObj.pyq_frequency ?? 2);
            // Insert topic
            const { data: topicData, error: topicError } = await supabase
              .from("topics")
              .upsert(
                {
                  chapter_id: chapterId,
                  slug: topicSlug,
                  name: topicName,
                  summary: `${topicName} - estimated ${estimatedMinutes} minutes`,
                  estimated_minutes: estimatedMinutes,
                  difficulty: topicDifficulty,
                  neet_weightage: topicWeightage,
                  topic_weightage: topicWeightage,
                  study_type: normalizedTopicStudyType,
                  pyq_frequency: pyqFrequency,
                  position: 0,
                },
                { onConflict: "chapter_id,slug" }
              )
              .select("id")
              .single();
            if (topicError) {
              console.error(
                `❌ Error inserting topic ${topicName}:`,
                topicError
              );
              continue;
            }
            stats.topics++;
            const topicId = topicData.id;
            // Process subtopics (flatten into concepts)
            if (topicObj.subtopics) {
              for (const subtopic of topicObj.subtopics) {
                const concepts = subtopic.concepts ?? [];
                for (const concept of concepts) {
                  const conceptSlug = concept.slug || generateSlug(concept.name);
                  const conceptUniqueKey = `${topicSlug}::${conceptSlug}`;
                  // Check for duplicate concept
                  if (seenSlugs.has(conceptUniqueKey)) {
                    stats.duplicates++;
                    continue;
                  }
                  seenSlugs.add(conceptUniqueKey);
                  // Insert concept
                  const { error: conceptError } = await supabase
                    .from("concepts")
                    .upsert(
                      {
                        topic_id: topicId,
                        slug: conceptSlug,
                        name: concept.name,
                        description:
                          concept.description || subtopic.name,
                        formula: concept.formula || null,
                        position: 0,
                      },
                      { onConflict: "topic_id,slug" }
                    );
                  if (conceptError) {
                    console.error(
                      `❌ Error inserting concept ${concept.name}:`,
                      conceptError
                    );
                    continue;
                  }
                  stats.concepts++;
                }
              }
            }
          }
        }
      }
    }
    // Create syllabus version record
    const { error: versionError } = await supabase
      .from("syllabus_versions")
      .insert({
        version: "2026-05-10-v1",
        name: "NEET 2026 Official Syllabus",
        description: "Comprehensive real NEET syllabus with 3 subjects (Physics 25%, Chemistry 25%, Biology 50%)",
        subjects_count: stats.subjects,
        chapters_count: stats.chapters,
        topics_count: stats.topics,
        concepts_count: stats.concepts,
        is_active: true,
      });
    if (versionError) {
      console.warn("⚠️  Could not create version record:", versionError);
    }
    console.log("\n✅ Seeding Complete!");
    console.log(`📊 Statistics:
      ✓ Subjects: ${stats.subjects}
      ✓ Chapters: ${stats.chapters}
      ✓ Topics: ${stats.topics}
      ✓ Concepts: ${stats.concepts}
      ⚠️  Duplicates skipped: ${stats.duplicates}
    `);
  } catch (error) {
    console.error("❌ Fatal error during seeding:", error);
    process.exit(1);
  }
}
// Run the seed
seedSyllabus();

-- The catalogue publishes the characters and the banquet. The independent
-- example in prisma/seed.ts is needed by the bilingual knowledge graph tests.
WITH banquet AS (
  SELECT e.id FROM "NarrativeEvent" e JOIN "Chapter" c ON c.id = e."chapterId"
  WHERE c.number = 359 AND e.sequence = 4
), fact AS (
  INSERT INTO "Fact" (id, "subjectType", "subjectId", predicate, value, "validFromEventId",
                      "truthStatus", "firstVisibleEventId")
  SELECT 'e2e-first-prince', 'CHARACTER', b.id, 'is',
         '{"title":"1st Prince","family":"Hui Guo Rou"}', e.id, 'CONFIRMED', e.id
  FROM "Character" b CROSS JOIN banquet e WHERE b.slug = 'prince-benjamin'
  RETURNING id, "validFromEventId"
)
INSERT INTO "KnowledgeState" (id, "observerCharacterId", "factId", "fromEventId", "epistemicState",
                              confidence, "acquisitionMethod", "acquisitionEventId")
SELECT 'e2e-kurapika-first-prince', k.id, f.id, f."validFromEventId",
       'KNOWN', 1, 'DIRECT_OBSERVATION', f."validFromEventId"
FROM "Character" k CROSS JOIN fact f WHERE k.slug = 'kurapika';
